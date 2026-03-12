output "master_private_ip" {
  value = aws_instance.master.private_ip
}

output "worker_private_ip" {
  value = aws_instance.worker.private_ip
}

output "worker2_private_ip" {
  value = aws_instance.worker2.private_ip
}

output "redis_private_ip" {
  value = aws_instance.redis.private_ip
}

output "bastion_public_ip" {
  value = aws_eip.bastion.public_ip
}

output "ssh_bastion" {
  value = "ssh -i ~/.ssh/pixel-war ubuntu@${aws_eip.bastion.public_ip}"
}

output "ssh_master" {
  value = "ssh -i ~/.ssh/pixel-war -J ubuntu@${aws_eip.bastion.public_ip} ubuntu@${aws_instance.master.private_ip}"
}

output "ssh_worker" {
  value = "ssh -i ~/.ssh/pixel-war -J ubuntu@${aws_eip.bastion.public_ip} ubuntu@${aws_instance.worker.private_ip}"
}

output "ssh_worker2" {
  value = "ssh -i ~/.ssh/pixel-war -J ubuntu@${aws_eip.bastion.public_ip} ubuntu@${aws_instance.worker2.private_ip}"
}

output "ssh_redis" {
  value = "ssh -i ~/.ssh/pixel-war -J ubuntu@${aws_eip.bastion.public_ip} ubuntu@${aws_instance.redis.private_ip}"
}

output "alb_dns" {
  value = "http://${aws_lb.main.dns_name}"
}
