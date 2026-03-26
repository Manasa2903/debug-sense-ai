#!/usr/bin/env bash
# DebugSense AI — Cloud Run Deployment Script
# Usage: ./deploy.sh <PROJECT_ID> <REGION>

set -euo pipefail

PROJECT_ID="${1:?Usage: ./deploy.sh <PROJECT_ID> [REGION]}"
REGION="${2:-us-central1}"
BACKEND_IMAGE="gcr.io/${PROJECT_ID}/debugsense-backend"
FRONTEND_IMAGE="gcr.io/${PROJECT_ID}/debugsense-frontend"

echo "=== DebugSense AI — Deploying to Cloud Run ==="
echo "Project: ${PROJECT_ID}"
echo "Region:  ${REGION}"
echo ""

# Enable required APIs
echo ">> Enabling required APIs..."
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  containerregistry.googleapis.com \
  --project="${PROJECT_ID}"

# Build and push backend
echo ">> Building backend..."
gcloud builds submit ./backend \
  --tag="${BACKEND_IMAGE}" \
  --project="${PROJECT_ID}"

# Deploy backend to Cloud Run
echo ">> Deploying backend to Cloud Run..."
gcloud run deploy debugsense-backend \
  --image="${BACKEND_IMAGE}" \
  --platform=managed \
  --region="${REGION}" \
  --allow-unauthenticated \
  --set-env-vars="GOOGLE_API_KEY=$(gcloud secrets versions access latest --secret=debugsense-gemini-key --project=${PROJECT_ID})" \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=0 \
  --max-instances=5 \
  --project="${PROJECT_ID}"

# Get backend URL
BACKEND_URL=$(gcloud run services describe debugsense-backend \
  --platform=managed \
  --region="${REGION}" \
  --format='value(status.url)' \
  --project="${PROJECT_ID}")

echo ">> Backend deployed at: ${BACKEND_URL}"

# Build frontend with backend URL baked into nginx config
echo ">> Building frontend..."
# Update nginx config with actual backend URL
TEMP_NGINX=$(mktemp)
sed "s|http://backend:8080|${BACKEND_URL}|g" ./frontend/nginx.conf > "${TEMP_NGINX}"
cp "${TEMP_NGINX}" ./frontend/nginx.conf
rm "${TEMP_NGINX}"

gcloud builds submit ./frontend \
  --tag="${FRONTEND_IMAGE}" \
  --project="${PROJECT_ID}"

# Deploy frontend to Cloud Run
echo ">> Deploying frontend to Cloud Run..."
gcloud run deploy debugsense-frontend \
  --image="${FRONTEND_IMAGE}" \
  --platform=managed \
  --region="${REGION}" \
  --allow-unauthenticated \
  --memory=256Mi \
  --cpu=1 \
  --min-instances=0 \
  --max-instances=3 \
  --project="${PROJECT_ID}"

FRONTEND_URL=$(gcloud run services describe debugsense-frontend \
  --platform=managed \
  --region="${REGION}" \
  --format='value(status.url)' \
  --project="${PROJECT_ID}")

echo ""
echo "=== Deployment Complete ==="
echo "Frontend: ${FRONTEND_URL}"
echo "Backend:  ${BACKEND_URL}"
echo "Health:   ${BACKEND_URL}/health"
