-- Seed data for testing
-- NOTE: This is for local testing only
-- In production, users are synced from Clerk via webhooks

-- Insert test users (replace with your actual Clerk user IDs for testing)
INSERT INTO users (clerk_user_id, email, name) VALUES
  ('user_test123', 'test1@example.com', 'Test User 1'),
  ('user_test456', 'test2@example.com', 'Test User 2')
ON CONFLICT (clerk_user_id) DO NOTHING;

-- Insert sample metrics for Test User 1
INSERT INTO user_metrics (user_id, metric_name, value, category) VALUES
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test123'),
    'Code Quality',
    4,
    'Development'
  ),
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test123'),
    'Team Collaboration',
    5,
    'Teamwork'
  ),
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test123'),
    'Documentation',
    3,
    'Development'
  ),
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test123'),
    'Meeting Punctuality',
    4,
    'Productivity'
  ),
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test123'),
    'Task Completion',
    5,
    'Productivity'
  );

-- Insert sample metrics for Test User 2
INSERT INTO user_metrics (user_id, metric_name, value, category) VALUES
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test456'),
    'Customer Satisfaction',
    5,
    'Service'
  ),
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test456'),
    'Response Time',
    4,
    'Service'
  ),
  (
    (SELECT id FROM users WHERE clerk_user_id = 'user_test456'),
    'Problem Resolution',
    4,
    'Service'
  );
