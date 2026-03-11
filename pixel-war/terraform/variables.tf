variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "eu-west-3"
}
variable "project_name" {
  description = "Nom du projet"
  type        = string
  default     = "pixel-war"
}
variable "instance_type" {
  description = "Type d'instance EC2"
  type        = string
  default     = "t3.micro"
}
variable "ssh_public_key_path" {
  description = "Chemin vers la clé publique SSH"
  type        = string
  default     = "~/.ssh/pixel-war.pub"
}