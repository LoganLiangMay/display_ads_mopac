# SQS Module

Creates SQS FIFO queues for the orchestrator service to route requests to backend services.

## Resources Created

### FIFO Queues
- `{name_prefix}-campaigns-queue.fifo`
- `{name_prefix}-copy-refresh-queue.fifo`
- `{name_prefix}-reporting-queue.fifo`
- `{name_prefix}-fraudguard-queue.fifo`

### Dead Letter Queues (DLQ)
- `{name_prefix}-campaigns-dlq.fifo`
- `{name_prefix}-copy-refresh-dlq.fifo`
- `{name_prefix}-reporting-dlq.fifo`
- `{name_prefix}-fraudguard-dlq.fifo`

## Configuration

- **FIFO Queue**: Enabled with content-based deduplication
- **Visibility Timeout**: 300 seconds (5 minutes) - default
- **Message Retention**: 345600 seconds (4 days) - default
- **Max Receive Count**: 3 attempts before moving to DLQ
- **DLQ Retention**: 1209600 seconds (14 days)

## Outputs

- `campaigns_queue_url` - Queue URL for campaigns service
- `copy_refresh_queue_url` - Queue URL for copy-refresh service
- `reporting_queue_url` - Queue URL for reporting service
- `fraudguard_queue_url` - Queue URL for fraudguard service
- `queue_urls` - Map of all queue URLs
- `queue_arns` - Map of all queue ARNs (for IAM policies)

## Usage

```hcl
module "sqs" {
  source = "./modules/sqs"
  
  name_prefix = "mopac-software-dev"
  
  # Optional overrides
  visibility_timeout        = 300
  message_retention_period  = 345600
  max_receive_count         = 3
}
```

## Notes

- FIFO queues ensure message ordering per MessageGroupId (tenant_id)
- Content-based deduplication prevents duplicate messages
- DLQs capture failed messages for debugging and reprocessing

