module.exports = {
  apps: [{
    name:      'digital-garden-api',
    script:    'dist/app.js',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT:     3001,
    },
  }],
};
