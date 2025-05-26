import { CGFappearance, CGFobject } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';

export class MyBucket extends CGFobject {
    constructor(scene, width, height) {
        super(scene);
        
        this.width = width;
        this.height = height;
        
        // Bucket state
        this.isEmpty = true;
        this.waterLevel = 0.0; // 0.0 to 1.0
        
        // Dimensions
        this.bucketObjectHeight = this.width * 1;
        this.topRadius = this.width * 0.7;
        this.bottomRadius = this.width * 0.6;
        
        // Connector properties
        this.connectorRadius = this.width * 0.03;
        this.connectorHeight = this.width * 0.3;
        this.numConnectors = 7; 
        this.connectorsFatness = this.width * 0.03; 
        
        this.initComponents();
        this.initMaterials();
    }
    
    initComponents() {
        // Main bucket (cone shape)
        this.bucket = new MyCone(
            this.scene, 
            16,
            this.topRadius,
            this.bottomRadius,
            false, 
            true, 
            this.bucketObjectHeight,
            true
        );
        
        // Spoke connectors (from center to edge)
        this.spokeConnector = new MyCone(
            this.scene, 
            16,
            this.connectorsFatness,
            this.connectorsFatness,
            true, 
            true, 
            2
        );
        

    }
    
    initMaterials() {
        this.connectorMaterial = new CGFappearance(this.scene);
        this.connectorMaterial.setAmbient(0.3, 0.3, 0.3, 1);
        this.connectorMaterial.setDiffuse(0.6, 0.6, 0.6, 1);
        this.connectorMaterial.setSpecular(0.8, 0.8, 0.8, 1);
        this.connectorMaterial.setShininess(50);
        
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.2, 0.4, 0.8, 1.0); 
        this.waterMaterial.setDiffuse(0.3, 0.6, 1.0, 1.0); 
        this.waterMaterial.setSpecular(0.8, 0.9, 1.0, 1.0);
        this.waterMaterial.setShininess(50);
        this.waterMaterial.setEmission(0.1, 0.3, 0.5, 0); 

        this.bucketMaterial = new CGFappearance(this.scene);
        this.bucketMaterial.setAmbient(0.4, 0.25, 0.15, 1.0);
        this.bucketMaterial.setDiffuse(0.7, 0.45, 0.25, 1.0);
        this.bucketMaterial.setSpecular(0.3, 0.2, 0.1, 1.0);
        this.bucketMaterial.setEmission(0.0, 0.0, 0.0, 1.0);
        this.bucketMaterial.setShininess(10);
    }
    
    // Set bucket state
    setBucketEmpty() {
        this.isEmpty = true;
        this.waterLevel = 0.0;
    }
    
    setBucketFull() {
        this.isEmpty = false;
        this.waterLevel = 1.0;
    }
    
    setWaterLevel(level) {
        this.waterLevel = Math.max(0.0, Math.min(1.0, level));
        this.isEmpty = this.waterLevel <= 0.05;
    }
    
    displayBucket() {
        this.bucketMaterial.apply();
        this.bucket.display();
    }
    
    displayConnectors() {
        this.connectorMaterial.apply();
        
        // Display spoke connectors (from center to edges)
        for (let i = 0; i < this.numConnectors; i++) {
            const angle = (i * 2 * Math.PI) / this.numConnectors;
            
            this.scene.pushMatrix();        
            this.scene.translate(0, 0, 0);
            this.scene.rotate(angle, 0, 1, 0);      
            this.scene.translate(this.topRadius * 0.4, 0, 0);
            this.scene.rotate(Math.PI/2, 0, 0, 1);
            
            this.spokeConnector.display();
            this.scene.popMatrix();
        }
    }
    
    displayWater() {
        if (!this.isEmpty && this.waterLevel > 0) {
            const diff = 0.1; 
            const waterTopRadius = this.bottomRadius + ((this.topRadius-this.bottomRadius) * this.waterLevel)
            const waterCylinder = new MyCone(
                this.scene,
                16,
                waterTopRadius - diff,
                0,
                true,
                false,
                0.1 // Just display top face
            );
            console.log("Displaying water at level:", this.waterLevel);
            this.waterMaterial.apply();
            
            this.scene.pushMatrix();
            
            const waterHeight = this.bucketObjectHeight * (1-this.waterLevel); // Adjust height based on water level
            this.scene.translate(0, waterHeight,  0);
            
            waterCylinder.display();
            this.scene.popMatrix();
        }
    }
    
    display() {
        this.scene.pushMatrix();
        
        // Display bucket body
        this.displayBucket();
        
        // Display water if present
        this.displayWater();
        
        // Display connector system
        this.displayConnectors();
        
        this.scene.popMatrix();
    }
    
    // Animation helper for filling/emptying
    fillBucket(deltaTime, fillRate = 0.02) {
        if (this.waterLevel < 1.0) {
            this.waterLevel += fillRate * deltaTime;
            if (this.waterLevel >= 1.0) {
                this.waterLevel = 1.0;
                this.isEmpty = false;
            }
        }
    }
    
    emptyBucket(deltaTime, emptyRate = 0.0005) {
        if (this.waterLevel > 0.0) {
            this.waterLevel -= emptyRate * deltaTime;
            if (this.waterLevel <= 0.0) {
                this.waterLevel = 0.0;
                this.isEmpty = true;
            }
        }
    }
}