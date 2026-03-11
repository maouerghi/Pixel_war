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
variable "instance_type_k3s" {
  type    = string
  default = "t3.small"
}

variable "instance_type_redis" {
  type    = string
  default = "t3.small"
}
variable "ssh_public_key_path" {
  description = "Chemin vers la clé publique SSH"
  type        = string
  default     = "~/.ssh/pixel-war.pub"
}