---
layout: ../../layouts/post.astro
title: A home server on an old TV box
description: Running Armbian and routing a test page through Cloudflare Tunnel.
dateFormatted: June 23, 2025
technical: true
---

![An Armbian home server with Cloudflare Tunnel](/assets/images/posts/armbian-stb-cloudflare-tunnel-guide.png)

An old Android TV box can be a useful place to experiment with self-hosting. This setup starts with a compatible box already running Armbian, SSH access, and a domain configured in Cloudflare.

The goal is simple. Run a test page on the box and give it a hostname without setting up port forwarding on the router. The example page is public. Keep private data and admin tools off it.

## Prepare Your Armbian Environment

### Update Your System

```bash
# Connect via SSH
ssh your-username@your-stb-ip

# Update package lists and system
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget nano htop
```

### Check System Architecture

```bash
# Check architecture
dpkg --print-architecture

# Common outputs:
# arm64 - for newer 64-bit ARM devices
# armhf - for older 32-bit ARM devices
```

### Configure Network Settings

```bash
# Check current IP
ip addr show

# Note your current IP (e.g., 192.168.0.100)
# Set static IP via router DHCP reservation for consistency
```

---

## Install and Configure Cloudflare Tunnel

### Download Cloudflared

Use this build for **ARM64**.

```bash
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64.deb
```

For **ARMHF**, use the ARM build.

```bash
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm.deb
```

### Install Cloudflared

```bash
sudo dpkg -i cloudflared.deb

# Verify installation
cloudflared --version
```

### Authenticate with Cloudflare

```bash
cloudflared tunnel login
```

Open the URL from the terminal in a browser.

- Log in to your Cloudflare account  
- Select your domain  
- Click **Authorize and Begin Tunneling**

---

## Create and Configure Your Tunnel

### Create a Named Tunnel

```bash
cloudflared tunnel create home-server-tunnel
```

Save the tunnel ID and credentials file path from the output. Use both in the configuration below.

### Create Configuration Directory

```bash
sudo mkdir -p /etc/cloudflared
```

### Configure Tunnel Routing

```bash
sudo nano /etc/cloudflared/config.yml
```

```yaml
tunnel: <YOUR_TUNNEL_ID>
credentials-file: <ABSOLUTE_PATH_TO_CREDENTIALS_FILE>

ingress:
  - hostname: status.yourdomain.com
    service: http://localhost:8080
  - service: http_status:404
```

---

## Set Up DNS Routing

```bash
cloudflared tunnel route dns home-server-tunnel status.yourdomain.com
```

This adds a CNAME record for the hostname in Cloudflare DNS.

---

## Install and Start the Tunnel Service

```bash
# Install systemd service
sudo cloudflared service install

# Enable on boot
sudo systemctl enable cloudflared

# Start the service
sudo systemctl start cloudflared
```

### Verify Service

```bash
sudo systemctl status cloudflared
sudo journalctl -u cloudflared.service -f
```

---

## Test Your Setup


Create a directory for the public test page. Bind the test server to the loopback address so the tunnel can reach it locally.

```bash
sudo apt install -y python3
mkdir -p ~/test-server
cd ~/test-server
echo '<h1>Hello from Armbian</h1>' > index.html
python3 -m http.server 8080 --bind 127.0.0.1
```

Replace the example hostname with your own and open it in a browser. If the page says “Hello from Armbian,” the request made it through the tunnel.

## When the page doesn’t load

Start with the local app, then check the tunnel logs and hostname. Run these in a second terminal while the server is running.

```bash
curl http://127.0.0.1:8080
sudo journalctl -u cloudflared.service --no-pager -n 50
nslookup status.yourdomain.com
```

If the local request works, compare the service port and hostname with the values in `/etc/cloudflared/config.yml`. Check that the service can read the credentials file. Restart it with `sudo systemctl restart cloudflared` after editing the configuration.

## After the test

Stop the Python server with Ctrl+C. Remove the public route when you’re finished experimenting. Before hosting anything private, configure access controls and check them from a separate browser session.

For a box with limited resources, I’d start with a small app. Keep the system up to date and check memory with `htop` and free space with `df -h`.
