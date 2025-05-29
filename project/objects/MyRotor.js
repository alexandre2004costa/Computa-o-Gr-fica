import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MyQuad } from '../figures/MyQuad.js';
import { MySphere } from '../figures/MySphere.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';

/**
 * MyRotor - Helicopter rotor system with rotating blades
 * 
 * This class creates a complete rotor assembly consisting of:
 * - A central hub (sphere)
 * - A base cone structure
 * - Multiple rotating blades arranged radially
 * 
 * The rotor can be customized with different blade counts
 */
export class MyRotor extends CGFobject {
    
    /**
     * Constructor for the helicopter rotor
     * @param {CGFscene} scene - The WebGL scene
     * @param {number} size - Overall size/radius of the rotor
     * @param {number} numBlades - Number of rotor blades (default: 4)
     */
    constructor(scene, size, numBlades = 4) {
        super(scene);
        
        // === ROTOR CONFIGURATION ===
        this.size = size;
        this.numBlades = numBlades;
        this.angle = 0; 
        this.spinnSpeed = 0.005;
        
        // === ROTOR COMPONENTS ===
        this.initializeComponents();
    }
    
    /**
     * Initialize all rotor components with appropriate sizing
     */
    initializeComponents() {
        // Central hub - small sphere at the center of the rotor
        this.hub = new MySphere(this.scene, {
            radius: this.size * 0.05,  
            slices: 16,               
            stacks: 16                 
        });
        
        // Base cone - structural element connecting rotor to helicopter body
        this.baseCone = new MyCone(
            this.scene, 
            16,                   
            this.size * 0.1,     
            this.size * 0.1,     
            true,                 
            false                 
        );
        
        // Rotor blade - using unit cube quad scaled to blade dimensions
        this.blade = new MyUnitCubeQuad(this.scene, null, null, null, null, null, null);

    }
    
    /**
     * Render the complete rotor assembly
     */
    display() {
        this.displayBase();
        this.displayHub();
        this.displayRotatingBlades();
    }
    
    /**
     * Display the base cone structure
     */
    displayBase() {
        this.scene.pushMatrix();
        
        // Position and scale the base cone
        this.scene.translate(0, -this.baseCone.height * 0.3, 0);  
        this.scene.scale(0.5, this.baseCone.height * 0.3, 0.5); 
        
        this.baseCone.display();
        
        this.scene.popMatrix();
    }
    
    /**
     * Display the central hub
     */
    displayHub() {
        this.scene.pushMatrix();
        
        this.scene.scale(1, 0.5, 1);
        
        this.hub.display();
        
        this.scene.popMatrix();
    }
    
    /**
     * Display all rotor blades with rotation animation
     */
    displayRotatingBlades() {
        this.scene.pushMatrix();
        
        // Apply main rotor rotation
        this.scene.rotate(this.angle, 0, 1, 0);
        
        // Create each blade around the rotor
        for(let i = 0; i < this.numBlades; i++) {
            this.displaySingleBlade(i);
        }
        
        this.scene.popMatrix();
    }
    
    /**
     * Display a single rotor blade at the specified position
     * @param {number} bladeIndex - Index of the blade (0 to numBlades-1)
     */
    displaySingleBlade(bladeIndex) {
        this.scene.pushMatrix();
        
        // === BLADE POSITIONING ===
        // Calculate angular position for this blade
        const bladeAngle = bladeIndex * 2 * Math.PI / this.numBlades;
        this.scene.rotate(bladeAngle, 0, 1, 0);
        this.scene.translate(this.size / 2, 0, 0);
        
        // === BLADE SCALING ===
        this.scene.scale(
            this.size,           
            this.size * 0.02,   
            this.size * 0.05     
        );
        
        // === BLADE RENDERING ===
        this.blade.display();
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI, 0, 1, 0); 
        this.blade.display();
        this.scene.popMatrix();
        
        this.scene.popMatrix();
    }
    
    /**
     * Update rotor animation - called each frame
     * Increments the rotation angle to create spinning effect
     */
    update(t) {
        this.angle += this.spinnSpeed * t;
        
        // Keep angle within 0-2π range to prevent overflow
        if (this.angle > 2 * Math.PI) {
             this.angle -= 2 * Math.PI;
        }
    }
}