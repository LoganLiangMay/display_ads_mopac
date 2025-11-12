output "campaigns_queue_url" {
  description = "SQS FIFO queue URL for campaigns service"
  value       = aws_sqs_queue.campaigns_queue.url
}

output "campaigns_queue_arn" {
  description = "SQS FIFO queue ARN for campaigns service"
  value       = aws_sqs_queue.campaigns_queue.arn
}

output "copy_refresh_queue_url" {
  description = "SQS FIFO queue URL for copy-refresh service"
  value       = aws_sqs_queue.copy_refresh_queue.url
}

output "copy_refresh_queue_arn" {
  description = "SQS FIFO queue ARN for copy-refresh service"
  value       = aws_sqs_queue.copy_refresh_queue.arn
}

output "reporting_queue_url" {
  description = "SQS FIFO queue URL for reporting service"
  value       = aws_sqs_queue.reporting_queue.url
}

output "reporting_queue_arn" {
  description = "SQS FIFO queue ARN for reporting service"
  value       = aws_sqs_queue.reporting_queue.arn
}

output "fraudguard_queue_url" {
  description = "SQS FIFO queue URL for fraudguard service"
  value       = aws_sqs_queue.fraudguard_queue.url
}

output "fraudguard_queue_arn" {
  description = "SQS FIFO queue ARN for fraudguard service"
  value       = aws_sqs_queue.fraudguard_queue.arn
}

output "queue_urls" {
  description = "Map of all queue URLs for easy reference"
  value = {
    campaigns    = aws_sqs_queue.campaigns_queue.url
    copy_refresh = aws_sqs_queue.copy_refresh_queue.url
    reporting    = aws_sqs_queue.reporting_queue.url
    fraudguard   = aws_sqs_queue.fraudguard_queue.url
  }
}

output "queue_arns" {
  description = "Map of all queue ARNs for IAM policies"
  value = {
    campaigns    = aws_sqs_queue.campaigns_queue.arn
    copy_refresh = aws_sqs_queue.copy_refresh_queue.arn
    reporting    = aws_sqs_queue.reporting_queue.arn
    fraudguard   = aws_sqs_queue.fraudguard_queue.arn
  }
}

