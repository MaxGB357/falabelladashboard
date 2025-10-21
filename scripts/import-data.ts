import { createClient } from '@supabase/supabase-js'
import { Database } from '../types/database'
import * as fs from 'fs'
import * as path from 'path'
import csv from 'csv-parser'

/**
 * Data Import Script
 *
 * Imports metrics from a CSV file into Supabase.
 *
 * CSV Format:
 * email,metric_name,value,category
 * user@example.com,Code Quality,4,Development
 * user@example.com,Team Collaboration,5,Teamwork
 *
 * Usage:
 * npm run import-data path/to/metrics.csv
 *
 * Environment Variables Required:
 * - NEXT_PUBLIC_SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY (NOT the anon key)
 */

interface CSVRow {
  email: string
  metric_name: string
  value: string
  category?: string
}

interface MetricRecord {
  user_id: string
  metric_name: string
  value: number
  category: string | null
}

async function importData(filePath: string) {
  console.log('🚀 Starting data import...\n')

  // Validate environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Missing environment variables')
    console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set')
    process.exit(1)
  }

  // Create Supabase admin client (bypasses RLS)
  const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  })

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Error: File not found: ${filePath}`)
    process.exit(1)
  }

  // Parse CSV file
  const rows: CSVRow[] = []

  await new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row: CSVRow) => {
        rows.push(row)
      })
      .on('end', resolve)
      .on('error', reject)
  })

  console.log(`📄 Loaded ${rows.length} rows from CSV\n`)

  // Group metrics by email
  const metricsByEmail = new Map<string, MetricRecord[]>()

  for (const row of rows) {
    // Validate data
    const value = parseInt(row.value, 10)
    if (isNaN(value) || value < 1 || value > 5) {
      console.warn(`⚠️  Skipping invalid value for ${row.email}: ${row.value}`)
      continue
    }

    if (!row.email || !row.metric_name) {
      console.warn(`⚠️  Skipping row with missing email or metric_name`)
      continue
    }

    // Get or create user
    let userId: string

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', row.email)
      .single()

    if (existingUser) {
      userId = existingUser.id
    } else {
      console.log(`👤 Creating user: ${row.email}`)
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          email: row.email,
          clerk_user_id: `import_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          name: row.email.split('@')[0],
        })
        .select('id')
        .single()

      if (error || !newUser) {
        console.error(`❌ Error creating user ${row.email}:`, error)
        continue
      }

      userId = newUser.id
    }

    // Store metric
    if (!metricsByEmail.has(row.email)) {
      metricsByEmail.set(row.email, [])
    }

    metricsByEmail.get(row.email)!.push({
      user_id: userId,
      metric_name: row.metric_name,
      value: value,
      category: row.category || null,
    })
  }

  // Insert metrics in batches
  let totalInserted = 0
  let totalFailed = 0

  for (const [email, metrics] of metricsByEmail.entries()) {
    console.log(`\n📊 Importing ${metrics.length} metrics for ${email}...`)

    const { error } = await supabase
      .from('user_metrics')
      .insert(metrics)

    if (error) {
      console.error(`❌ Error importing metrics for ${email}:`, error)
      totalFailed += metrics.length
    } else {
      console.log(`✅ Successfully imported ${metrics.length} metrics`)
      totalInserted += metrics.length
    }
  }

  // Summary
  console.log('\n' + '='.repeat(50))
  console.log('📈 Import Summary')
  console.log('='.repeat(50))
  console.log(`Total rows processed: ${rows.length}`)
  console.log(`Successfully imported: ${totalInserted}`)
  console.log(`Failed: ${totalFailed}`)
  console.log('='.repeat(50))
  console.log('\n✨ Import complete!\n')
}

// Run the script
const args = process.argv.slice(2)

if (args.length === 0) {
  console.error('Usage: npm run import-data <path-to-csv-file>')
  console.error('Example: npm run import-data data/metrics.csv')
  process.exit(1)
}

const filePath = path.resolve(args[0])

importData(filePath).catch((error) => {
  console.error('❌ Fatal error:', error)
  process.exit(1)
})
