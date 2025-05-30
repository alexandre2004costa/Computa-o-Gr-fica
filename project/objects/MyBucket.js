import { CGFappearance, CGFobject } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';

/**
 * MyBucket - A 3D bucket object with water simulation capabilities
 * Features:
 * - Cone-shaped bucket with top/bottom radius control
 * - Spoke connectors for structural detail
 * - Dynamic water level visualization
 * - Water emptying animation
 */
export class MyBucket extends CGFobject {
    /**
     * Creates a bucket object with specified dimensions
     * @param {CGFscene} scene - The WebGL scene context
     * @param {number} width - Base width/diameter of the bucket
     * @param {number} height - Height of the bucket
     */
    constructor(scene, width, height) {
        super(scene);
        
        // === BASIC DIMENSIONS ===
        this.width = width;
        this.height = height;
        
        // === BUCKET STATE PROPERTIES ===
        this.isEmpty = true;           
        this.waterLevel = 0.0;         // Water level from 0.0 (empty) to 1.0 (full)
        
        // === BUCKET GEOMETRY CALCULATIONS ===
        this.bucketObjectHeight = this.width * 1.0;     
        this.topRadius = this.width * 0.7;              
        this.bottomRadius = this.width * 0.6;          
        
        // === CONNECTOR SYSTEM PROPERTIES ===
        this.connectorRadius = this.width * 0.03;      
        this.connectorHeight = this.width * 0.3;       
        this.numConnectors = 6;                         
        this.connectorsFatness = this.width * 0.03;     
        
        this.initComponents();
        this.initMaterials();
    }
    
    /**
     * Initializes 3D geometric components of the bucket
     */
    initComponents() {
        // === MAIN BUCKET GEOMETRY ===
        // Creates a tapered cone shape for the bucket body
        this.bucket = new MyCone(
            this.scene, 
            16,                         
            this.topRadius,              
            this.bottomRadius,           
            false,                       // Don't show top cap
            true,                        
            this.bucketObjectHeight,     
            true                         // Show inside faces
        );
        
        // === STRUCTURAL CONNECTORS ===
        // Creates cylindrical spokes from center to bucket edge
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
    
    /**
     * Initializes materials for different bucket components
     */
    initMaterials() {
        // === CONNECTOR MATERIAL (Metallic/Gray) ===
        this.connectorMaterial = new CGFappearance(this.scene);
        this.connectorMaterial.setAmbient(0.3, 0.3, 0.3, 1);    
        this.connectorMaterial.setDiffuse(0.6, 0.6, 0.6, 1);    
        this.connectorMaterial.setSpecular(0.8, 0.8, 0.8, 1);   
        this.connectorMaterial.setShininess(50);                 
        
        // === WATER MATERIAL (Blue/Translucent) ===
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.2, 0.4, 0.8, 1.0);      
        this.waterMaterial.setDiffuse(0.3, 0.6, 1.0, 1.0);      
        this.waterMaterial.setSpecular(0.8, 0.9, 1.0, 1.0);     
        this.waterMaterial.setShininess(50);                    
        this.waterMaterial.setEmission(0.1, 0.3, 0.5, 0);       

        // === BUCKET MATERIAL (Brown/Wood-like) ===
        this.bucketMaterial = new CGFappearance(this.scene);
        this.bucketMaterial.setAmbient(0.4, 0.25, 0.15, 1.0);   
        this.bucketMaterial.setDiffuse(0.7, 0.45, 0.25, 1.0);  
        this.bucketMaterial.setSpecular(0.3, 0.2, 0.1, 1.0);   
        this.bucketMaterial.setEmission(0.0, 0.0, 0.0, 1.0);   
        this.bucketMaterial.setShininess(10);                    
    }
    
    /**
     * Sets the water level in the bucket
     * @param {number} level - Water level from 0.0 (empty) to 1.0 (full)
     */
    setWaterLevel(level) {
        // Clamp level between 0.0 and 1.0
        this.waterLevel = Math.max(0.0, Math.min(1.0, level));
        
        // Update empty state (consider nearly empty as empty)
        this.isEmpty = this.waterLevel <= 0.05;
    }
    
    /**
     * Renders the main bucket structure
     */
    displayBucket() {
        this.bucketMaterial.apply();
        this.bucket.display();
    }
    
    /**
     * Renders the structural connector spokes
     * Creates radial spokes from center to bucket edges
     */
    displayConnectors() {
        this.connectorMaterial.apply();
        
        for (let i = 0; i < this.numConnectors; i++) {
            const angle = (i * 2 * Math.PI) / this.numConnectors;
            
            this.scene.pushMatrix();
            
            // Small offset to avoid z-fight
            const yOffset = i * 0.001; 
            this.scene.translate(0, yOffset, 0);
            
            this.scene.rotate(angle, 0, 1, 0);
            this.scene.translate(this.topRadius * 0.4, 0, 0);
            this.scene.rotate(Math.PI/2, 0, 0, 1);
            
            this.spokeConnector.display();
            this.scene.popMatrix();
        }
    }
    
    /**
     * Renders the water surface based on current water level
     * Creates a tapered water surface that matches bucket shape
     */
    displayWater() {
        if (!this.isEmpty && this.waterLevel > 0) {
            // === WATER SURFACE GEOMETRY ===
            const diff = 0.1; // Slight diff from bucket walls
            
            // Calculate water surface radius based on bucket taper and water level
            const waterTopRadius = this.bottomRadius + 
                ((this.topRadius - this.bottomRadius) * this.waterLevel);
            
            // Create water surface as a flat circular disc
            const waterSurface = new MyCone(
                this.scene,
                16,                                   
                waterTopRadius - diff,         // Radius slightly smaller than bucket
                0,                                     
                true,                                  
                false,                                 // Don't show bottom face, no need
                0.1                                    
            );
            
            // === WATER POSITIONING ===
            this.waterMaterial.apply();
            this.scene.pushMatrix();
            
            // Position water surface at appropriate height
            const waterHeight = this.bucketObjectHeight * (1 - this.waterLevel);

            this.scene.translate(0, waterHeight, 0);
            
            if (this.waterLevel > 0.1 ) waterSurface.display(); // Small diff to avoid face fight w bucket
            this.scene.popMatrix();
        }
    }
    
    /**
     * Main display method - renders all bucket components
     * Order: Bucket → Water → Connectors 
     */
    display() {
        this.scene.pushMatrix();
        
        this.displayBucket();     
        this.displayWater();     
        this.displayConnectors();  
        
        this.scene.popMatrix();
    }
    
    /**
     * Gradually empties the bucket over time (for water dropping animation)
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {number} emptyRate - Rate of water level decrease
     */
    emptyBucket(deltaTime, emptyRate = 0.0005) {
        if (this.waterLevel > 0.0) {
            // Decrease water level based on time and rate
            this.waterLevel -= emptyRate * deltaTime;
            
            // Ensure water level doesn't go below zero
            if (this.waterLevel <= 0.0) {
                this.waterLevel = 0.0;
                this.isEmpty = true;
            }
        }
    }
}