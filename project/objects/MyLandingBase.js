import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MyBucket } from './MyBucket.js';

/**
 * MyLandingBase - Helicopter landing gear system with retractable bucket
 * Features:
 * - Multi-leg landing gear configuration
 * - Retractable water bucket with rotation capability
 * - Dynamic bucket height adjustment
 * - Connector system linking legs to bucket
 */
export class MyLandingBase extends CGFobject {
    /**
     * Creates a landing base system for the helicopter
     * @param {CGFscene} scene - The WebGL scene context
     * @param {number} width - Base width for proportional sizing
     * @param {number} height - Base height for bucket calculations
     */
    constructor(scene, width, height) {
        super(scene);
        
        // === BASIC DIMENSIONS ===
        this.width = width;
        this.height = height;
        
        // === BUCKET SYSTEM STATE ===
        this.showBucket = false;                    
        this.bucketRotation = 0;                  
        this.isReleasingWater = false;              
        
        // === BUCKET POSITIONING PROPERTIES ===
        this.maxBucketHeight = height * 5;          
        this.bucketHeight = -this.width * 0.5;     
        this.scale = this.bucketHeight * 0.5;      
        this.bucketObjectHeight = this.width * 1;  
        
        // === COMPONENT INITIALIZATION ===
        this.initBucketSystem(scene, width, height);
        this.initLandingGear(scene, width);
        this.initMaterials(scene);
    }
    
    /**
     * Initializes the bucket system components
     */
    initBucketSystem(scene, width, height) {
        // === WATER BUCKET ===
        this.bucket = new MyBucket(scene, width, height);
        this.bucket.isEmpty = true;                 // Start with empty bucket
        this.bucket.setWaterLevel(0);              
        
        // === BUCKET CONNECTOR CABLES ===
        // Cylindrical connectors linking landing legs to bucket
        this.bucketConnector = new MyCone(scene, 
            20,                                     
            this.width * 0.03,                      
            this.width * 0.03,                      
            false,                                
            false                                   
        );
    }
    
    /**
     * Initializes the landing gear components
     */
    initLandingGear(scene, width) {
        // === LANDING GEAR LEGS ===
        // Cylindrical legs for helicopter support
        this.leg = new MyCone(scene, 
            8,                                      
            width * 0.05,                           
            width * 0.05,                           
            true,                                   
            true                                    
        );
    }
    
    /**
     * Initializes materials for landing gear components
     */
    initMaterials(scene) {
        // === METALLIC LANDING GEAR MATERIAL ===
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.2, 0.2, 0.2, 1);     
        this.material.setDiffuse(0.7, 0.7, 0.7, 1);    
        this.material.setSpecular(0.5, 0.5, 0.5, 1);    
        this.material.setShininess(30);                 
        this.material.loadTexture('images/rotor.png');   
        this.material.setTextureWrap('REPEAT', 'REPEAT'); 
    }

    /**
     * Renders the complete landing base system
     */
    display() {
        this.material.apply();
        
        // === MAIN LANDING GEAR CONFIGURATION ===
        this.displayMainLandingLegs();
        this.displayBucketConnectors();
        
        // === AUXILIARY SUPPORT STRUTS ===
        this.displayHorizontalSupports();
        this.displayAngledSupports();
        
        // === BUCKET SYSTEM ===
        this.displayBucket();
    }
    
    /**
     * Displays the four main vertical landing legs
     */
    displayMainLandingLegs() {
        // === CORNER LANDING LEGS ===
        // Four legs positioned at corners of landing base
        const legPositions = [
            { x: -1, z: -1 },  // Back-left
            { x: -1, z:  1 },  // Back-right  
            { x:  1, z: -1 },  // Front-left
            { x:  1, z:  1 }   // Front-right
        ];
        
        for (const pos of legPositions) {
            this.scene.pushMatrix();
            this.scene.translate(
                pos.x * this.width * 0.8,    
                0,                           
                pos.z * this.width * 0.5     
            );
            this.scene.scale(1, this.width * 0.8, 1);
            this.leg.display();
            this.scene.popMatrix();
        }
    }
    
    /**
     * Displays connector cables from landing legs to bucket
     */
    displayBucketConnectors() {
        if (!this.showBucket) return;  // Only show connectors when bucket is deployed
        
        const baseX = this.width * 0.8;
        const baseZ = this.width * 0.5;
        
        // === CABLE CONNECTIONS ===
        // Connect each corner leg to the bucket center
        for (let x of [-1, 1]) {
            for (let z of [-1, 1]) {
                // Calculate connection points
                const start = { x: x * baseX, y: 0, z: z * baseZ };              // Leg position
                const end = { x: 0, y: -this.width/this.scale, z: 0 };           // Bucket position
                
                // Calculate cable geometry
                const dx = end.x - start.x;
                const dy = end.y - start.y;
                const dz = end.z - start.z;
                const length = Math.sqrt(dx*dx + dy*dy + dz*dz);
                
                // Calculate orientation angles
                const angleY = Math.atan2(dx, dz);                             
                const angleX = Math.atan2(dy, Math.sqrt(dx*dx + dz*dz));         
                
                // Render connector cable
                this.scene.pushMatrix();
                this.scene.translate(start.x, start.y, start.z);         
                this.scene.rotate(Math.PI, 1, 0, 0);                   
                this.scene.rotate(-angleY, 0, 1, 0);                    
                this.scene.rotate(angleX, 1, 0, 0);                     
                this.scene.scale(0.5, length * this.scale, 0.5);      
                this.bucketConnector.display();
                this.scene.popMatrix();
            }
        }
    }
    
    /**
     * Displays horizontal support struts
     */
    displayHorizontalSupports() {
        // === SIDE HORIZONTAL SUPPORTS ===
        // Two horizontal structures on the sides for structural stability
        for (let z of [-1, 1]) {
            this.scene.pushMatrix();
            this.scene.translate(this.width, 0, z * this.width * 0.5);  
            this.scene.rotate(Math.PI/2, 0, 0, 1);                     
            this.scene.scale(1, this.width * 2, 1);                     
            this.leg.display();
            this.scene.popMatrix();
        }
    }
    
    /**
     * Displays angled diagonal support struts
     */
    displayAngledSupports() {
        // === DIAGONAL SUPPORT STRUTS ===
        // Angled supports for additional structural integrity
        for (let z of [-1, 1]) {
            this.scene.pushMatrix();
            this.scene.translate(
                this.width * 1.5,          
                this.width / 2,             
                z * this.width * 0.5       
            );
            this.scene.rotate(Math.PI/2 + Math.PI/4, 0, 0, 1);  
            this.scene.scale(1, this.width / 1.3, 1);           
            this.leg.display();
            this.scene.popMatrix();
        }
    }
    
    /**
     * Displays the water bucket when deployed
     */
    displayBucket() {
        if (!this.showBucket) return;  // Only render when bucket is visible
        
        // === BUCKET POSITIONING AND ROTATION ===
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bucketHeight, 0);      
        this.scene.rotate(Math.PI, 1, 0, 0);               
        this.scene.rotate(this.bucketRotation, 1, 0, 0);  
        
        this.bucket.display();
        this.scene.popMatrix();
    }
}