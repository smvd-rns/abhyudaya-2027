// PM2 Cluster Config for Dedicated Server / KVM 4 (4 vCPU, 16 GB RAM)
module.exports = {
  apps: [
    {
      name: 'abhyudaya-api',
      script: 'dist/server.js',
      instances: 'max', // Uses all 4 vCPU cores simultaneously
      exec_mode: 'cluster',
      max_memory_restart: '900M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      kill_timeout: 6000,
      listen_timeout: 8000,
    },
  ],
};
