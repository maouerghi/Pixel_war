# ssh key 
resource "aws_key_pair" "pixel_war" {
  key_name   = "${var.project_name}-key"
  public_key = file(var.ssh_public_key_path)

  tags = { Name = "${var.project_name}-key" }
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}
# load balancer security group : we are gonna allow all from internet 
resource "aws_security_group" "alb" {
  name        = "${var.project_name}-sg-alb"
  description = "Security group pour le Load Balancer"
  vpc_id      = aws_vpc.main.id
  tags        = { Name = "${var.project_name}-sg-alb" }
  # HTTP from internet ; 
  ingress {
    description = "HTTP depuis internet"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  # HTTPS from internet 
  ingress {
    description = "HTTPS depuis internet"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  # we are gonna allow all trafic sortant : 
  egress {
    description = "Tout le trafic sortant"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
resource "aws_security_group" "k3s" {
  name        = "${var.project_name}-sg-k3s"
  description = "Security group pour les nodes k3s"
  vpc_id      = aws_vpc.main.id
  tags        = { Name = "${var.project_name}-sg-k3s" }
  # HTTP And HTTPS From LoadBalancer
  ingress {
    description     = "HTTP depuis internet"
    from_port       = 80
    to_port         = 80
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }
  ingress {
    description     = "HTTPS depuis internet"
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }
  # Accepte SSH + trafic K8s + trafic depuis ALB
  ingress {
    description = "SSH admin"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    description = "k3s API server"
    from_port   = 6443
    to_port     = 6443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  # kubelet communication between inter-nodes
  ingress {
    description = "Flannel VXLAN - reseau pods"
    from_port   = 10250
    to_port     = 10250
    protocol    = "tcp"
    self        = true
  }
  ingress {
    description = "Flannel VXLAN - reseau pods"
    from_port   = 8472
    to_port     = 8472
    protocol    = "udp"
    self        = true
  }

  egress {
    description = "Tout le trafic sortant"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
resource "aws_security_group" "redis" {
  name        = "${var.project_name}-sg-redis"
  description = "Security group pour la BD redis"
  vpc_id      = aws_vpc.main.id
  tags        = { Name = "${var.project_name}-sg-redis" }
  # Allow only connexions comming from k3s
  ingress {
    description     = "ssh depuis "
    from_port       = 22
    to_port         = 22
    protocol        = "tcp"
    security_groups = [aws_security_group.k3s.id]
  }
  ingress {
    description     = "Redis port - depuis k3s nodes uniquement"
    from_port       = 6379
    to_port         = 6379
    protocol        = "tcp"
    security_groups = [aws_security_group.k3s.id]
  }
  ingress {
    description     = "SSH depuis bastion"
    from_port       = 22
    to_port         = 22
    protocol        = "tcp"
    security_groups = [aws_security_group.bastion.id] 
  }
  egress {
    description = "Tout le trafic sortant"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "bastion" {
  name   = "${var.project_name}-sg-bastion"
  vpc_id = aws_vpc.main.id

  ingress {
    description = "SSH depuis internet"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "${var.project_name}-sg-bastion" }
}

resource "aws_instance" "master" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type_k3s
  subnet_id              = aws_subnet.private_k3s.id
  vpc_security_group_ids = [aws_security_group.k3s.id]
  key_name               = aws_key_pair.pixel_war.key_name

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    Name    = "${var.project_name}-master"
    Role    = "master"
    Project = var.project_name
  }
}
resource "aws_instance" "worker" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type_k3s
  subnet_id              = aws_subnet.private_k3s.id
  vpc_security_group_ids = [aws_security_group.k3s.id]
  key_name               = aws_key_pair.pixel_war.key_name

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    Name    = "${var.project_name}-worker"
    Role    = "worker"
    Project = var.project_name
  }
}
resource "aws_instance" "worker2" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type_k3s
  subnet_id              = aws_subnet.private_k3s.id
  vpc_security_group_ids = [aws_security_group.k3s.id]
  key_name               = aws_key_pair.pixel_war.key_name

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    Name    = "${var.project_name}-worker2"
    Role    = "worker2"
    Project = var.project_name
  }
}
resource "aws_instance" "redis" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type_redis
  subnet_id              = aws_subnet.private_db.id
  vpc_security_group_ids = [aws_security_group.redis.id]
  key_name               = aws_key_pair.pixel_war.key_name

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    Name    = "${var.project_name}-redis"
    Role    = "redis"
    Project = var.project_name
  }
}

resource "aws_instance" "bastion" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.public_a.id 
  vpc_security_group_ids = [aws_security_group.bastion.id]
  key_name               = aws_key_pair.pixel_war.key_name

  root_block_device {
    volume_size = 8
    volume_type = "gp3"
  }

  tags = {
    Name    = "${var.project_name}-bastion"
    Role    = "bastion"
    Project = var.project_name
  }
}

#  les ips fixes ! 
resource "aws_eip" "master" {
  instance = aws_instance.master.id
  domain   = "vpc"
  tags     = { Name = "${var.project_name}-eip-master" }
}
resource "aws_eip" "bastion" {
  instance = aws_instance.bastion.id
  domain   = "vpc"
  tags = { Name = "${var.project_name}-eip-bastion" }
}

# load balancer : 


resource "aws_lb" "main" {
  name               = "${var.project_name}-alb" 
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets = [
    aws_subnet.public_a.id,
    aws_subnet.public_b.id
  ]
  tags = { Name = "${var.project_name}-alb" }
}

resource "aws_lb_target_group" "k3s" {
  name     = "${var.project_name}-tg"
  port     = 80
  protocol = "HTTP"
  vpc_id   = aws_vpc.main.id

  health_check {
    path                = "/"
    protocol            = "HTTP"
    healthy_threshold   = 2
    unhealthy_threshold = 2
    interval            = 30
    timeout             = 5
  }

  tags = { Name = "${var.project_name}-tg" }
}

# Attache master et worker au target group
resource "aws_lb_target_group_attachment" "master" {
  target_group_arn = aws_lb_target_group.k3s.arn
  target_id        = aws_instance.master.id
  port             = 80
}
resource "aws_lb_target_group_attachment" "worker" {
  target_group_arn = aws_lb_target_group.k3s.arn
  target_id        = aws_instance.worker.id
  port             = 80
}
resource "aws_lb_target_group_attachment" "worker2" {
  target_group_arn = aws_lb_target_group.k3s.arn
  target_id        = aws_instance.worker2.id
  port             = 80
}

# Listener HTTP — redirige vers k3s
resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.k3s.arn
  }
}

