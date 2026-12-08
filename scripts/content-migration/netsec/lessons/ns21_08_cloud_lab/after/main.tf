resource "aws_security_group" "app" {
  name        = "app"
  description = "aplikacja: wejscie tylko z load balancera"
  vpc_id      = "vpc-1"
}
resource "aws_vpc_security_group_ingress_rule" "app_from_lb" {
  description                  = "HTTPS z load balancera"
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = "sg-lb"
  from_port                    = 8443
  to_port                      = 8443
  ip_protocol                  = "tcp"
}
resource "aws_vpc_security_group_egress_rule" "app_to_db" {
  description                  = "PostgreSQL"
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = aws_security_group.db.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}

resource "aws_security_group" "db" {
  name        = "db"
  description = "baza: wejscie tylko z aplikacji"
  vpc_id      = "vpc-1"
}
resource "aws_vpc_security_group_ingress_rule" "db_from_app" {
  description                  = "PostgreSQL z aplikacji"
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.app.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}

resource "aws_instance" "app" {
  ami                         = "ami-123"
  instance_type               = "t3.small"
  subnet_id                   = "subnet-private"
  associate_public_ip_address = false
  vpc_security_group_ids      = [aws_security_group.app.id]
  iam_instance_profile        = aws_iam_instance_profile.app.name
  ebs_optimized               = true
  monitoring                  = true
  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }
  root_block_device {
    encrypted = true
  }
}

resource "aws_iam_role" "app" {
  name               = "app"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { Service = "ec2.amazonaws.com" } }] })
}
resource "aws_iam_instance_profile" "app" {
  name = "app"
  role = aws_iam_role.app.name
}
resource "aws_iam_role_policy" "app" {
  name   = "app"
  role   = aws_iam_role.app.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = ["s3:GetObject", "s3:PutObject"], Resource = "arn:aws:s3:::faktury-lab/app/*" }] })
}

resource "aws_iam_role" "partner" {
  name               = "partner"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { AWS = "arn:aws:iam::111122223333:role/serwis" }, Condition = { StringEquals = { "sts:ExternalId" = "losowa-wartosc-umowy" } } }] })
}

resource "aws_db_instance" "main" {
  identifier                          = "main"
  engine                              = "postgres"
  instance_class                      = "db.t3.micro"
  allocated_storage                   = 20
  username                            = "app"
  manage_master_user_password         = true
  publicly_accessible                 = false
  storage_encrypted                   = true
  vpc_security_group_ids              = [aws_security_group.db.id]
  iam_database_authentication_enabled = true
  backup_retention_period             = 14
  deletion_protection                 = true
  copy_tags_to_snapshot               = true
  auto_minor_version_upgrade          = true
  final_snapshot_identifier           = "main-final"
  enabled_cloudwatch_logs_exports     = ["postgresql"]
}

resource "aws_s3_bucket" "invoices" {
  bucket = "faktury-lab"
}
resource "aws_s3_bucket_public_access_block" "invoices" {
  bucket                  = aws_s3_bucket.invoices.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
resource "aws_s3_bucket_versioning" "invoices" {
  bucket = aws_s3_bucket.invoices.id
  versioning_configuration {
    status = "Enabled"
  }
}
