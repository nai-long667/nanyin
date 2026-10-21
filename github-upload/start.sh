#!/bin/sh

# 启动后端服务
pm2 start server.js --name nanyin-backend --no-daemon &

# 启动Nginx
nginx -g 'daemon off;'
