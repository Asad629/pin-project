#!/usr/bin/env bash
# Opens an SSM port-forwarding tunnel to staging or production RDS via the
# bastion instance. Leave the terminal running; Ctrl+C to close.
#
# Usage:
#   ./scripts/tunnel.sh prod     # tunnel to production RDS
#   ./scripts/tunnel.sh stg      # tunnel to staging RDS
#
# Then point Postico / psql / scripts at localhost:15432.

set -euo pipefail

AWS_REGION=${AWS_REGION:-us-east-1}
LOCAL_PORT=${LOCAL_PORT:-15432}
BASTION_NAME=${BASTION_NAME:-pinpoint-bastion}

ENV=${1:-}
case "$ENV" in
  prod) DB_HOST=pinpoin-prod.cbxmlnomzp2y.us-east-1.rds.amazonaws.com ;;
  stg)  DB_HOST=pinpoint-st.cbxmlnomzp2y.us-east-1.rds.amazonaws.com ;;
  *)    echo "Usage: $0 prod|stg" >&2; exit 1 ;;
esac

BASTION_ID=$(aws ec2 describe-instances \
  --region "$AWS_REGION" \
  --filters "Name=tag:Name,Values=$BASTION_NAME" "Name=instance-state-name,Values=running" \
  --query 'Reservations[0].Instances[0].InstanceId' \
  --output text)

if [ -z "$BASTION_ID" ] || [ "$BASTION_ID" = "None" ]; then
  echo "Bastion '$BASTION_NAME' not running" >&2
  exit 1
fi

echo "Tunnel: $ENV ($DB_HOST) -> localhost:$LOCAL_PORT via $BASTION_ID"
echo "Connect with: postgresql://<user>:<password>@localhost:$LOCAL_PORT/pinpoint"
echo "Ctrl+C to close."

aws ssm start-session \
  --region "$AWS_REGION" \
  --target "$BASTION_ID" \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters "{\"host\":[\"$DB_HOST\"],\"portNumber\":[\"5432\"],\"localPortNumber\":[\"$LOCAL_PORT\"]}"
