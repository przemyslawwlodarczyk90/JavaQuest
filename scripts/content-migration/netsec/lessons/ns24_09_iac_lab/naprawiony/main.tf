# Lab 24/09 — ta sama infrastruktura po poprawkach. Nic nie jest wdrażane: lab robi tylko terraform plan.
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "= 6.75.0" }
  }
}

provider "aws" {
  region                      = "eu-central-1"
  access_key                  = "lab"
  secret_key                  = "lab"
  skip_credentials_validation = true
  skip_requesting_account_id  = true
  skip_metadata_api_check     = true
  skip_region_validation      = true
}

variable "admin_cidr" {
  description = "Sieć VPN administratorów"
  type        = string
  default     = "10.99.0.0/24"
  validation {
    condition     = var.admin_cidr != "0.0.0.0/0"
    error_message = "SSH nie może być otwarte na cały internet."
  }
}

resource "aws_vpc" "main" {
  cidr_block = "10.24.0.0/16"
}

resource "aws_flow_log" "main" {
  vpc_id               = aws_vpc.main.id
  traffic_type         = "ALL"
  log_destination_type = "s3"
  log_destination      = "arn:aws:s3:::sklep-flow-logs-lab-2409"
}

resource "aws_default_security_group" "default" {
  vpc_id = aws_vpc.main.id
}

resource "aws_security_group" "alb" {
  name        = "sklep-alb"
  description = "HTTPS z internetu tylko do ALB"
  vpc_id      = aws_vpc.main.id
}

resource "aws_vpc_security_group_ingress_rule" "alb_https" {
  security_group_id = aws_security_group.alb.id
  description       = "HTTPS od klientow"
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 443
  to_port           = 443
  ip_protocol       = "tcp"
}

resource "aws_security_group" "app" {
  name        = "sklep-app"
  description = "Aplikacja: tylko od ALB i z VPN"
  vpc_id      = aws_vpc.main.id
}

resource "aws_vpc_security_group_ingress_rule" "app_from_alb" {
  security_group_id            = aws_security_group.app.id
  description                  = "HTTP od ALB"
  referenced_security_group_id = aws_security_group.alb.id
  from_port                    = 8080
  to_port                      = 8080
  ip_protocol                  = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "app_ssh" {
  security_group_id = aws_security_group.app.id
  description       = "SSH z VPN"
  cidr_ipv4         = var.admin_cidr
  from_port         = 22
  to_port           = 22
  ip_protocol       = "tcp"
}

resource "aws_security_group" "db" {
  name        = "sklep-db"
  description = "PostgreSQL tylko od aplikacji"
  vpc_id      = aws_vpc.main.id
}

resource "aws_vpc_security_group_ingress_rule" "db_from_app" {
  security_group_id            = aws_security_group.db.id
  description                  = "PostgreSQL od aplikacji"
  referenced_security_group_id = aws_security_group.app.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}

resource "aws_kms_key" "dane" {
  description         = "Klucz danych sklepu"
  enable_key_rotation = true
}

resource "aws_s3_bucket" "faktury" {
  # checkov:skip=CKV_AWS_144:Replikacja między regionami nie jest wymagana (RPO 24 h z kopii AWS Backup) — decyzja ryzyka R-17
  # checkov:skip=CKV2_AWS_62:Powiadomienia o zdarzeniach S3 nie są używane — audyt przez CloudTrail data events
  # checkov:skip=CKV_AWS_18:Logi dostępu przez CloudTrail data events zamiast S3 server access logging
  bucket = "sklep-faktury-lab-2409"
}

resource "aws_s3_bucket_public_access_block" "faktury" {
  bucket                  = aws_s3_bucket.faktury.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "faktury" {
  bucket = aws_s3_bucket.faktury.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.dane.arn
    }
  }
}

resource "aws_s3_bucket_versioning" "faktury" {
  bucket = aws_s3_bucket.faktury.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "faktury" {
  bucket = aws_s3_bucket.faktury.id
  rule {
    id     = "archiwum"
    status = "Enabled"
    filter {}
    transition {
      days          = 90
      storage_class = "GLACIER"
    }
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}

resource "aws_db_instance" "sklep" {
  # checkov:skip=CKV_AWS_157:Multi-AZ wyłączone w środowisku testowym — decyzja ryzyka R-18 (produkcja ma Multi-AZ)
  # checkov:skip=CKV2_AWS_30:Logowanie zapytań przez pgaudit w grupie parametrów zarządzanej poza tym modułem
  identifier                          = "sklep-db"
  engine                              = "postgres"
  engine_version                      = "17.6"
  instance_class                      = "db.t4g.micro"
  allocated_storage                   = 20
  username                            = "sklep"
  manage_master_user_password         = true
  publicly_accessible                 = false
  storage_encrypted                   = true
  kms_key_id                          = aws_kms_key.dane.arn
  vpc_security_group_ids              = [aws_security_group.db.id]
  iam_database_authentication_enabled = true
  deletion_protection                 = true
  backup_retention_period             = 7
  copy_tags_to_snapshot               = true
  auto_minor_version_upgrade          = true
  monitoring_interval                 = 60
  monitoring_role_arn                 = "arn:aws:iam::123456789012:role/rds-monitoring"
  performance_insights_enabled        = true
  performance_insights_kms_key_id     = aws_kms_key.dane.arn
  enabled_cloudwatch_logs_exports     = ["postgresql", "upgrade"]
  skip_final_snapshot                 = false
  final_snapshot_identifier           = "sklep-db-final"
}
