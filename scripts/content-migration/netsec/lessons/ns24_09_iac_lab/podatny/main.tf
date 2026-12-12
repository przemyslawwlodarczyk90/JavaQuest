# Lab 24/09 — infrastruktura sklepu „żeby działało” (NIE kopiuj). Nic nie jest wdrażane: lab robi tylko terraform plan
# z fikcyjnymi poświadczeniami i skanuje kod oraz plan.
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
  description = "Skąd wolno administrować (ustawiane w zmiennych środowiska CI)"
  type        = string
  default     = "0.0.0.0/0"
}

variable "app_ports" {
  type    = list(number)
  default = [8080, 5432]
}

resource "aws_vpc" "main" {
  cidr_block = "10.24.0.0/16"
}

resource "aws_security_group" "app" {
  name   = "sklep-app"
  vpc_id = aws_vpc.main.id

  ingress {
    description = "SSH dla adminow"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.admin_cidr]
  }

  dynamic "ingress" {
    for_each = var.app_ports
    content {
      description = "port aplikacji"
      from_port   = ingress.value
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_s3_bucket" "faktury" {
  bucket = "sklep-faktury-lab-2409"
}

resource "aws_s3_bucket_public_access_block" "faktury" {
  bucket                  = aws_s3_bucket.faktury.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_db_instance" "sklep" {
  identifier          = "sklep-db"
  engine              = "postgres"
  engine_version      = "17.6"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "sklep"
  password            = "Haslo-Lab-2409!"
  publicly_accessible = true
  storage_encrypted   = false
  skip_final_snapshot = true
}
