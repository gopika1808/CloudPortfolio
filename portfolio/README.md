# Cloud-Deployed Personal Portfolio

Responsive portfolio built with semantic HTML5, CSS3 and vanilla JavaScript, deployed on AWS S3 static website hosting with an optional custom domain on Route 53.

**Sections:** Hero, About, Technical Skills, Projects (filterable), Education, Experience, Contact.
**Features:** mobile menu, dark mode (saves choice, follows system setting), scroll reveal, active nav highlighting, animated skill bars, validated contact form, custom 404 page, skip link, keyboard focus styles, reduced-motion support.

## Structure

```
portfolio/
├── index.html       # Single-page portfolio
├── error.html       # Custom 404 (S3 error document)
├── css/style.css
├── js/main.js
├── images/          # avatar, favicon, project thumbnails (SVG)
└── deploy/
    ├── deploy.sh            # CLI deployment (create + sync)
    ├── bucket-policy.json   # Public read policy
    ├── website-config.json  # Index/error documents
    ├── route53-record.json  # DNS alias record template
    └── ec2-userdata.sh      # Alternative: nginx on EC2
```

## 1. Personalise (do this first)

Search the project for these placeholders and replace them:

| Find | Replace with |
|---|---|
| `Your Name`, `YN` | Your name and initials |
| `you@example.com` (index.html and `TO` in js/main.js) | Your email |
| `YOUR-USERNAME` | GitHub / LinkedIn usernames |
| `+91 00000 00000`, `City, Country` | Your phone and location |
| Education, Experience, project text | Your real details |
| `images/avatar.svg` | Your photo (keep the `alt` text meaningful) |

Preview locally by opening `index.html` or running `python3 -m http.server 8000`.

## 2. Deploy to S3

**CLI:** `aws configure`, then from this folder:
```bash
chmod +x deploy/deploy.sh
./deploy/deploy.sh yourname-portfolio-2026 ap-south-1
```
Re-run the same command to publish updates.

**Console:** create a bucket, untick *Block all public access*, upload the site files (not `deploy/`), enable *Static website hosting* (index `index.html`, error `error.html`), and add `deploy/bucket-policy.json` with your bucket name under Permissions > Bucket policy. Open the website endpoint shown in Properties.

## 3. Custom domain with Route 53 (optional)

1. Buy or transfer a domain in Route 53 (or point your registrar's nameservers at a Route 53 hosted zone).
2. Name the bucket exactly like the host name, e.g. `www.yourdomain.com`. S3 website hosting matches on the Host header.
3. In `deploy/route53-record.json` set `Name` to your host and check the S3 website **hosted zone ID** and endpoint for your region in the [AWS endpoints table](https://docs.aws.amazon.com/general/latest/gr/s3.html#s3_website_region_endpoints). The values provided are for `ap-south-1`.
4. Apply it:
   ```bash
   aws route53 change-resource-record-sets --hosted-zone-id YOUR_ZONE_ID \
     --change-batch file://deploy/route53-record.json
   ```
   (Console: Hosted zone > Create record > A, Alias to S3 website endpoint.)
5. Wait a few minutes for DNS, then test `http://www.yourdomain.com`. Check with `dig www.yourdomain.com` or `nslookup`.
6. Optional apex redirect: create a second bucket named `yourdomain.com` set to *Redirect requests* to `www.yourdomain.com`, with its own alias record.

**HTTPS (recommended):** S3 website endpoints are HTTP only. Create an ACM certificate in `us-east-1`, put a CloudFront distribution in front of the bucket website endpoint, and point the Route 53 alias to CloudFront instead.

## Alternative: EC2

Launch an Amazon Linux 2023 instance with `deploy/ec2-userdata.sh` as user data, open port 80 (and SSH from your IP only), then point an A record (or an Elastic IP) at it. S3 is cheaper and needs no patching, so use EC2 only if you need a server.

## 4. Test checklist

- [ ] Endpoint loads over HTTP and all sections render
- [ ] CSS, JS and images load (no 403/404 in DevTools Network tab)
- [ ] A wrong URL shows the custom 404 page
- [ ] Mobile layout works (DevTools device mode); hamburger menu opens
- [ ] Dark mode toggle and project filters work
- [ ] Contact form validates and opens your email app
- [ ] Custom domain resolves (if used)
- [ ] Lighthouse scores (Chrome DevTools) for Performance, Accessibility, SEO

## Security notes

- The policy grants only `s3:GetObject` on objects. Nobody can list, upload or delete.
- Public access is opened for this bucket only, never account-wide.
- Don't put private files or secrets in the bucket, and keep `deploy/` out of it.
- Contact form uses `mailto:` because S3 can't run server code. For a real form backend use API Gateway + Lambda + SES.

## Troubleshooting

| Problem | Fix |
|---|---|
| 403 Forbidden | Policy missing or has the wrong bucket name, or Block Public Access still on |
| 404 on home | `index.html` not at the bucket root |
| Domain doesn't load | Bucket name must equal the host name; wait for DNS; verify the alias target |
| Old version showing | Hard refresh (Ctrl+Shift+R); with CloudFront, create an invalidation |

## Clean up

```bash
aws s3 rb s3://BUCKET --force
```
Delete the Route 53 record, and the hosted zone if unused (it costs about $0.50/month).

## Reference

[AWS: Host a static website](https://aws.amazon.com/getting-started/hands-on/host-static-website/)
