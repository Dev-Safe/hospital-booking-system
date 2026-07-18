output "vps_ip_address" {
  description = "Public IPv4 address of the provisioned VPS"
  value       = digitalocean_droplet.hbs_vps.ipv4_address
}

output "vps_id" {
  value = digitalocean_droplet.hbs_vps.id
}
