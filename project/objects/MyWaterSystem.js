import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MySphere } from '../figures/MySphere.js';

export class MyWaterDrop extends CGFobject {
    constructor(scene, startX, startY, startZ, velocityX = 0, velocityZ = 0) {
        super(scene);
        
        const angle = Math.random() * Math.PI * 2; 
        const radius = Math.random() * 1.0 + 0.5; 
        this.position = { 
            x: startX + Math.cos(angle) * radius,
            y: startY - (Math.random()) * 5.0,
            z: startZ + Math.sin(angle) * radius
        };
        
        this.velocity = {
            x: velocityX + (Math.random() - 0.5) * 0.0002,
            y: 0,
            z: velocityZ + (Math.random() - 0.5) * 0.0002
        };
        
        this.gravity = -0.0001;
        this.airResistance = 0.01;
        this.bounceDamping = 0.3;
        this.groundLevel = 0;
        
        this.size = 0.5 + Math.random() * 0.05;
        this.alpha = 1.0;
        this.fadeRate = 0.005;
        
        this.active = true;
        this.bounceCount = 0;
        this.maxBounces = 3;
        this.lifeTime = 0;
        this.maxLifeTime = 300; 
        

        this.initComponents();
        this.initMaterials();
    }
    
    initComponents() {
        this.droplet = new MySphere(this.scene, {
            radius: this.size,
            slices: 8,
            stacks: 8
        });
    }
    
    initMaterials() {
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.2, 0.4, 0.8, 1.0); 
        this.waterMaterial.setDiffuse(0.3, 0.6, 1.0, 1.0); 
        this.waterMaterial.setSpecular(0.8, 0.9, 1.0, 1.0);
        this.waterMaterial.setShininess(50);
        this.waterMaterial.setEmission(0.1, 0.3, 0.5, 0); 
    }
    
    update(deltaTime = 1) {
        if (!this.active) return;
        
        this.lifeTime += deltaTime;
        this.velocity.y += this.gravity * deltaTime;
        
        this.velocity.x *= (1 - this.airResistance);
        this.velocity.z *= (1 - this.airResistance);
        this.velocity.y *= (1 - this.airResistance * 0.5);
        
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.position.z += this.velocity.z * deltaTime;

        if (this.position.y <= this.groundLevel ) {
            if (this.bounceCount < this.maxBounces) {
                this.position.y = this.groundLevel ;
                this.velocity.y = -this.velocity.y * this.bounceDamping;
                this.velocity.x *= 1.8; 
                this.velocity.z *= 1.8; 
                this.bounceCount++;
                
                this.size *= 0.7;
            } else {
                this.position.y = this.groundLevel + this.size;
                this.velocity.x = 0;
                this.velocity.y = 0;
                this.velocity.z = 0;
            }
        }

        if (this.bounceCount >= this.maxBounces || this.lifeTime > this.maxLifeTime * 0.7) {
            this.alpha -= this.fadeRate;
            if (this.alpha <= 0) {
                this.active = false;
            }
        }
        
        this.updateMaterialAlpha();
    }
    
    updateMaterialAlpha() {
        this.waterMaterial.setAmbient(0.1, 0.3, 0.6, this.alpha);
        this.waterMaterial.setDiffuse(0.2, 0.5, 0.8, this.alpha);
        this.waterMaterial.setSpecular(0.8, 0.9, 1.0, this.alpha);
    }
    
    display() {
        if (!this.active) return;
            
        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        this.scene.scale(this.size, this.size, this.size);
        this.waterMaterial.apply();
        this.droplet.display();
        this.scene.popMatrix();
    }
    
    isActive() {
        return this.active;
    }
    
    setGroundLevel(level) {
        this.groundLevel = level;
    }
}

export class MyWaterSystem extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.droplets = [];
        this.maxDroplets = 5000;
        this.spawnRate = 50; 
        this.isActive = false;
        
        this.sourcePosition = { x: 0, y: 50, z: 0 };
        this.sourceVelocity = { x: 0, z: 0 };
        this.groundLevel = 0;
        
        this.flowDuration = 0;
        this.maxFlowDuration = 100; 
    }
    
    setSource(x, y, z, velX = 0, velZ = 0) {
        this.sourcePosition.x = x;
        this.sourcePosition.y = y;
        this.sourcePosition.z = z;
        this.sourceVelocity.x = velX;
        this.sourceVelocity.z = velZ;
    }
    
    startWaterFlow(duration = null) {
        this.isActive = true;
        this.flowDuration = 0;
        if (duration) {
            this.maxFlowDuration = duration;
        }
    }
    
    stopWaterFlow() {
        this.isActive = false;
        this.flowDuration = 0;
    }
    
    setGroundLevel(level) {
        this.groundLevel = level;
        this.droplets.forEach(droplet => {
            droplet.setGroundLevel(level);
        });
    }
    
    update(deltaTime = 1) {
        if (this.isActive) {
            this.flowDuration += deltaTime;
            if (this.flowDuration >= this.maxFlowDuration) {
                this.isActive = false;
            }
        }
        
        if (this.isActive && this.droplets.length < this.maxDroplets) {
            for (let i = 0; i < this.spawnRate; i++) {
                if (this.droplets.length >= this.maxDroplets) break;
                
                const droplet = new MyWaterDrop(
                    this.scene,
                    this.sourcePosition.x,
                    this.sourcePosition.y,
                    this.sourcePosition.z,
                    this.sourceVelocity.x,
                    this.sourceVelocity.z
                );
                
                droplet.setGroundLevel(this.groundLevel);
                this.droplets.push(droplet);
            }
        }
        
        for (let i = this.droplets.length - 1; i >= 0; i--) {
            this.droplets[i].update(deltaTime);
            
            // Remove inactive droplets
            if (!this.droplets[i].isActive()) {
                this.droplets.splice(i, 1);
            }
        }
    }
    
    display() {
        // Sort droplets by distance for proper alpha blending
        const cameraPos = this.scene.camera.position || { x: 0, y: 0, z: 0 };
        
        this.droplets.sort((a, b) => {
            const distA = Math.pow(a.position.x - cameraPos.x, 2) + 
                         Math.pow(a.position.y - cameraPos.y, 2) + 
                         Math.pow(a.position.z - cameraPos.z, 2);
            const distB = Math.pow(b.position.x - cameraPos.x, 2) + 
                         Math.pow(b.position.y - cameraPos.y, 2) + 
                         Math.pow(b.position.z - cameraPos.z, 2);
            return distB - distA; // Far to near
        });

        this.droplets.forEach(droplet => {
            droplet.display();
        });
    }
    
    clear() {
        this.droplets = [];
        this.isActive = false;
    }
    
    getActiveDropletCount() {
        return this.droplets.length;
    }
}