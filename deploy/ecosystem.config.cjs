module.exports = {
  apps: [
    {
      name: 'mern-ecommerce-api',
      script: 'server.js',
      cwd: '/var/www/mern-ecommerce/backend',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      restart_delay: 4000,
      kill_timeout: 5000,
      env: {
        NODE_ENV: 'development',
        PORT: 5000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      out_file: '/var/log/pm2/mern-ecommerce-out.log',
      error_file: '/var/log/pm2/mern-ecommerce-error.log',
      merge_logs: true,
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
