import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MySphere } from '../figures/MySphere.js';

/**
 * Individual water droplet with physics simulation
 * Handles falling, bouncing, fading, and collision with ground
 */
export class MyWaterDrop extends CGFobject {
    constructor(scene, startX, startY, startZ, velocityX = 0, velocityZ = 0) {
        super(scene);
        
        this.initializePosition(startX, startY, startZ);
        this.initializePhysics(velocityX, velocityZ);
        this.initializeProperties();
        this.initComponents();
        this.initMaterials();
    }
    
    /**
     * Initialize droplet spawn position with random offset
     */
    initializePosition(startX, startY, startZ) {
        const angle = Math.random() * Math.PI * 2; 
        const radius = Math.random() * 1.0 + 0.5; 
        
        this.position = { 
            x: startX + Math.cos(angle) * radius,
            y: startY - (Math.random()) * 5.0,  // Random initial drop height
            z: startZ + Math.sin(angle) * radius
        };
    }
    
    /**
     * Initialize physics properties and constraints
     */
    initializePhysics(velocityX, velocityZ) {
        this.velocity = {
            x: velocityX + (Math.random() - 0.5) * 0.0002,
            y: 0,
            z: velocityZ + (Math.random() - 0.5) * 0.0002
        };
        
        // Physics constants
        this.gravity = -0.0001;
        this.airResistance = 0.01;
        this.bounceDamping = 0.3;
        this.groundLevel = 0;
    }
    
    /**
     * Initialize droplet visual and lifecycle properties
     */
    initializeProperties() {
        this.size = 0.5 + Math.random() * 0.05;
        this.alpha = 1.0;
        this.fadeRate = 0.005;
        
        this.active = true;
        this.bounceCount = 0;
        this.maxBounces = 3;
        this.lifeTime = 0;
        this.maxLifeTime = 300;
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
    
    /**
     * Main physics and lifecycle update
     */
    update(deltaTime = 1) {
        if (!this.active) return;
        
        this.lifeTime += deltaTime;
        this.updatePhysics(deltaTime);
        this.handleGroundCollision();
        this.updateLifecycle();
        this.updateMaterialAlpha();
    }
    
    /**
     * Apply gravity and air resistance
     */
    updatePhysics(deltaTime) {
        this.velocity.y += this.gravity * deltaTime;
        
        // Apply air resistance
        this.velocity.x *= (1 - this.airResistance);
        this.velocity.z *= (1 - this.airResistance);
        this.velocity.y *= (1 - this.airResistance * 0.5);
        
        // Update position
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.position.z += this.velocity.z * deltaTime;
    }
    
    /**
     * Handle bounce mechanics and ground interaction
     */
    handleGroundCollision() {
        if (this.position.y <= this.groundLevel) {
            if (this.bounceCount < this.maxBounces) {
                // Bounce with energy loss
                this.position.y = this.groundLevel;
                this.velocity.y = -this.velocity.y * this.bounceDamping;
                this.velocity.x *= 0.8; // Spread effect on bounce
                this.velocity.z *= 0.8;
                this.bounceCount++;
                this.size *= 0.7; // Shrink on impact
            } else {
                // Stop bouncing, settle on ground
                this.position.y = this.groundLevel + this.size;
                this.velocity.x = this.velocity.y = this.velocity.z = 0;
            }
        }
    }
    
    /**
     * Handle droplet fading and deactivation
     */
    updateLifecycle() {
        if (this.bounceCount >= this.maxBounces || this.lifeTime > this.maxLifeTime * 0.7) {
            this.alpha -= this.fadeRate;
            if (this.alpha <= 0) {
                this.active = false;
            }
        }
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

/**
 * Water system that manages multiple droplets
 * Handles spawning, updating, and rendering of water effects
 */
export class MyWaterSystem extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.droplets = [];
        this.maxDroplets = 5000;
        this.spawnRate = 50;
        this.isActive = false;
        
        // Water source configuration
        this.sourcePosition = { x: 0, y: 50, z: 0 };
        this.sourceVelocity = { x: 0, z: 0 };
        this.groundLevel = 0;
        
        // Flow control
        this.flowDuration = 0;
        this.maxFlowDuration = 100;
    }
    
    /**
     * Configure water source position and initial velocity
     */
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
    
    /**
     * Update ground level for all existing droplets
     */
    setGroundLevel(level) {
        this.groundLevel = level;
        this.droplets.forEach(droplet => {
            droplet.setGroundLevel(level);
        });
    }
    
    /**
     * Main system update - spawns new droplets and updates existing ones
     */
    update(deltaTime = 1) {
        this.updateFlowControl(deltaTime);
        this.spawnDroplets();
        this.updateDroplets(deltaTime);
    }
    
    /**
     * Handle flow duration and automatic stopping
     */
    updateFlowControl(deltaTime) {
        if (this.isActive) {
            this.flowDuration += deltaTime;
            if (this.flowDuration >= this.maxFlowDuration) {
                this.isActive = false;
            }
        }
    }
    
    /**
     * Spawn new droplets when system is active
     */
    spawnDroplets() {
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
    }
    
    /**
     * Update all droplets and remove inactive ones
     */
    updateDroplets(deltaTime) {
        for (let i = this.droplets.length - 1; i >= 0; i--) {
            this.droplets[i].update(deltaTime);
            
            if (!this.droplets[i].isActive()) {
                this.droplets.splice(i, 1);
            }
        }
    }
    
    /**
     * Render all droplets with proper depth sorting for transparency
     */
    display() {
        // Sort by distance for proper alpha blending
        const cameraPos = this.scene.camera.position || { x: 0, y: 0, z: 0 };
        
        this.droplets.sort((a, b) => {
            const distA = Math.pow(a.position.x - cameraPos.x, 2) + 
                         Math.pow(a.position.y - cameraPos.y, 2) + 
                         Math.pow(a.position.z - cameraPos.z, 2);
            const distB = Math.pow(b.position.x - cameraPos.x, 2) + 
                         Math.pow(b.position.y - cameraPos.y, 2) + 
                         Math.pow(b.position.z - cameraPos.z, 2);
            return distB - distA; // Render far to near
        });

        this.droplets.forEach(droplet => {
            droplet.display();
        });
    }
    
    clear() {
        this.droplets = [];
        this.isActive = false;
    }
    

}