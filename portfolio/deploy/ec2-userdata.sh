#!/bin/bash
# Alternative to S3: paste this into "User data" when launching an EC2 instance
# (Amazon Linux 2023, t2.micro/t3.micro). Security group: allow HTTP 80 from anywhere,
# SSH 22 from "My IP" only. Then pull your site from GitHub.
dnf update -y
dnf install -y nginx git
systemctl enable --now nginx
rm -rf /usr/share/nginx/html/*
git clone https://github.com/YOUR-USERNAME/portfolio.git /tmp/portfolio
cp -r /tmp/portfolio/* /usr/share/nginx/html/
# custom 404 page
sed -i 's#^\(\s*\)error_page 404 /404.html;#\1error_page 404 /error.html;#' /etc/nginx/nginx.conf
systemctl restart nginx
