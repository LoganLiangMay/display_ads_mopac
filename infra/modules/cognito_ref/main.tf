variable "user_pool_id" {
  description = "Existing Cognito user pool ID"
  type        = string
}

data "aws_cognito_user_pool" "shared" {
  user_pool_id = var.user_pool_id
}

output "user_pool_id" {
  value = data.aws_cognito_user_pool.shared.id
}

output "user_pool_arn" {
  value = data.aws_cognito_user_pool.shared.arn
}
