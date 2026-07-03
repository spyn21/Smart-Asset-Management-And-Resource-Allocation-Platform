#!/bin/sh
set -e

BACKEND_HOST="${BACKEND_URL:-backend:5000}"
export BACKEND_HOST

envsubst '${BACKEND_HOST}' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf

exec nginx -g 'daemon off;'
