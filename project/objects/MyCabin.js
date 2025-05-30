import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MySphere } from '../figures/MySphere.js';

/**
 * MyCabin - Helicopter cabin constructed from geometric primitives
 * Features:
 * - Multi-part cabin structure using unit cubes with selective face rendering
 * - Spherical front nose section
 * - Glass and body material support for different cabin sections
 */
export class MyCabin extends CGFobject {
    /**
     * Creates a helicopter cabin with specified width
     * @param {CGFscene} scene - The WebGL scene context
     * @param {number} width - Base width used for proportional sizing
     */
    constructor(scene, width) {
        super(scene);
        this.width = width;

        // === CABIN STRUCTURE COMPONENTS ===
        // Each cabin section uses selective face rendering for complex shapes
        // MyUnitCubeQuad parameters: (scene, textures..., left, right, top, back, front, bottom)
        
        // === TOP WINDSCREEN SECTION ===
        // Shows: no bottom
        this.topWindscreen = new MyUnitCubeQuad(scene, 
            null, null, null, null, null, null,   
            true, true, true, true, true, false   
        );

        // === UPPER WINDSCREEN SECTION ===
        // Shows: no top
        this.upperWindscreen = new MyUnitCubeQuad(scene, 
            null, null, null, null, null, null,   
            true, true, false, true, true, true    
        );

        // === LOWER BODY SECTION ===
        // Shows: no front 
        this.lowerBody = new MyUnitCubeQuad(scene, 
            null, null, null, null, null, null,   
            true, true, true, true, false, true    
        );

        // === BOTTOM BODY SECTION ===
        // Shows: no top/front
        this.bottomBody = new MyUnitCubeQuad(scene, 
            null, null, null, null, null, null,   
            true, true, false, true, false, true   
        );

        // === FRONT NOSE SECTION ===
        // Spherical nose for aerodynamic appearance
        this.frontNose = new MySphere(scene, {
            radius: this.width / 3,     
            slices: 16,                
            stacks: 16                  
        });
    }

    /**
     * Renders the complete helicopter cabin with materials
     * @param {CGFappearance} bodyMaterial - Material for cabin body sections
     * @param {CGFappearance} glassMaterial - Material for windscreen sections
     */
    display(bodyMaterial, glassMaterial) {
        
        // === WINDSCREEN SECTIONS (Glass Material) ===
        glassMaterial.apply();
        
        // --- TOP WINDSCREEN ---
        this.scene.pushMatrix();
        this.scene.scale(5, 2, 3.51);                   
        this.scene.rotate(-Math.PI/16, 0, 0, 1);         
        this.topWindscreen.display();
        this.scene.popMatrix();

        // --- UPPER WINDSCREEN ---
        this.scene.pushMatrix();
        this.scene.translate(this.width/1.6, -this.width/5, 0);  
        this.scene.scale(5, 2, 3.52);                          
        this.scene.rotate(-Math.PI/3, 0, 0, 1);                
        this.upperWindscreen.display();
        this.scene.popMatrix();

        // === BODY SECTIONS (Body Material) ===
        bodyMaterial.apply();
        
        // --- LOWER BODY SECTION ---
        this.scene.pushMatrix();
        this.scene.translate(this.width/1.15, -this.width/1.6, 0);  
        this.scene.scale(5, 2, 3.53);                              
        this.lowerBody.display();
        this.scene.popMatrix();
   
        // --- BOTTOM BODY SECTION ---
        // Landing base area
        this.scene.pushMatrix();
        this.scene.translate(this.width/1.1, -this.width/1.05, 0);  
        this.scene.rotate(Math.PI/16, 0, 0, 1);                     
        this.scene.scale(5, 1, 3.5);                                
        this.bottomBody.display();
        this.scene.popMatrix();

        // === NOSE SECTION ===
        this.scene.pushMatrix();
        this.scene.translate(this.width*1.5, -this.width/1.5, 0);   
        this.scene.scale(2.5, 1, 1.7);                             
        this.frontNose.display();
        this.scene.popMatrix();
    }
}