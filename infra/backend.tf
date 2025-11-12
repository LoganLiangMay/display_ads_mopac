terraform {
  backend "s3" {
    bucket         = "mopac-software-terraform-state"
    key            = "core/dev/terraform.tfstate" # change for stage/prod later
    region         = "us-east-1"
    dynamodb_table = "mopac-software-terraform-locks"
    encrypt        = true
  }
}
