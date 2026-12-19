#!/usr/bin/env bash
# Deploy the portfolio to S3 static website hosting.
# Run from the project root:  ./deploy/deploy.sh www.yourdomain.com [region]
# For a custom domain the bucket name MUST equal the domain (e.g. www.yourdomain.com).
# With no domain, use any unique name (e.g. yourname-portfolio-2026).
set -euo pipefail

BUCKET="${1:?Usage: ./deploy/deploy.sh <bucket-name> [region]}"
REGION="${2:-ap-south-1}"

if ! aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null; then
  echo "Creating bucket $BUCKET in $REGION"
  if [ "$REGION" = "us-east-1" ]; then
    aws s3api create-bucket --bucket "$BUCKET" --region "$REGION"
  else
    aws s3api create-bucket --bucket "$BUCKET" --region "$REGION" \
      --create-bucket-configuration LocationConstraint="$REGION"
  fi
  echo "Allowing public policies on this bucket only"
  aws s3api put-public-access-block --bucket "$BUCKET" \
    --public-access-block-configuration \
    BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false
  aws s3api put-bucket-website --bucket "$BUCKET" \
    --website-configuration file://deploy/website-config.json
  sed "s/YOUR-BUCKET-NAME/$BUCKET/g" deploy/bucket-policy.json > /tmp/portfolio-policy.json
  aws s3api put-bucket-policy --bucket "$BUCKET" --policy file:///tmp/portfolio-policy.json
fi

echo "Uploading site (re-run this command any time to publish updates)"
aws s3 sync . "s3://$BUCKET" --delete \
  --exclude "deploy/*" --exclude "README.md" --exclude "NOTES.txt" \
  --exclude ".git/*" --exclude ".gitignore"

echo
echo "Live at: http://$BUCKET.s3-website.$REGION.amazonaws.com"
