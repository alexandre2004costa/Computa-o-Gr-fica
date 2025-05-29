import { CGFobject, CGFshader, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyFlame } from '../figures/MyFlame.js';

/**
 * MyFire - Creates a fire effect with multiple animated flames
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} x - X position
 * @param {Number} y - Y Position
 * @param {Number} z - Z position
 * @param {Number} intensity - Fire intensity (affects size and number of flames)
 */
export class MyFire extends CGFobject {
    constructor(scene, x = 0, y = 0, z = 0, intensity = 1.0) {
        super(scene);
        this.position = { x, y, z };
        this.intensity = intensity;
        
        // Create base flame geometry
        this.flameGeometry = new MyFlame(this.scene, 5, 10);
        
        this.initFlames();
        this.initMaterials();
        this.initShaders();
        
        // Setup animation timing
        this.startTime = Date.now() / 1000;
        this.lastTime = this.startTime;
    }

    /**
     * Initializes multiple flames with randomized properties
     */
    initFlames() {
        // Number of flames based on fire intensity
        const numFlames = Math.round(3 + this.intensity * 2); 
        
        // Arrays to store flame properties
        this.flameOffsets = new Array(numFlames);
        this.flameScales = new Array(numFlames);
        this.flameAnimations = new Array(numFlames);

        // Generate randomized properties for each flame
        for (let i = 0; i < numFlames; i++) {
            // Position each flame in a circular pattern
            const angle = (i / numFlames) * 2 * Math.PI;
            const distanceFromCenter = 0.8 * Math.random() + 0.5;

            // Offset from fire center position
            this.flameOffsets[i] = {
                x: Math.cos(angle) * distanceFromCenter,
                y: 0,
                z: Math.sin(angle) * distanceFromCenter
            };

            // Randomize scale for each flame
            this.flameScales[i] = {
                x: 1.0 + Math.random() * 0.3,
                y: Math.random() * 2.0 + 1.5,
                z: 1.0 + Math.random() * 0.3
            };

            // Animation parameters for each flame
            this.flameAnimations[i] = {
                speed: 2.0 + Math.random() * 2.0,
                intensity: 0.2 + Math.random() * 0.2,
                phase: Math.random() * Math.PI * 2
            };
        }
    }
    
    /**
     * Initializes materials and textures for the fire
     */
    initMaterials() {
        // Material for flames
        this.fireMaterial = new CGFappearance(this.scene);
        this.fireMaterial.setAmbient(0.3, 0.3, 0.3, 1.0);
        this.fireMaterial.setDiffuse(0.7, 0.7, 0.7, 1.0);
        this.fireMaterial.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.fireMaterial.setEmission(0.5, 0.5, 0.5, 1.0); 
        
        // Flame color gradient texture
        this.colorTexture = new CGFtexture(this.scene, "images/fireGradient.png");
    }
    
    /**
     * Initializes shaders for flame animation
     */
    initShaders() {
        this.shader = new CGFshader(this.scene.gl, "shaders/fire.vert", "shaders/fire.frag");
        
        // Set default shader uniform values
        this.shader.setUniformsValues({ 
            timeFactor: 0.0,
            intensity: this.intensity,
            waveSpeed: 2.0,
            waveIntensity: 0.3,
            phaseOffset: 0.0
        });
    }
    
    /**
     * Updates fire animation
     * @param {Number} t - Current time
     */
    update(t) {
        const currentTime = Date.now() / 1000;
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update shader time parameter
        this.shader.setUniformsValues({ 
            timeFactor: t,
            intensity: this.intensity
        });
        
        // Occasionally randomize a flame's properties for varied effect
        if (Math.random() < 0.02) {  
            const flameIndex = Math.floor(Math.random() * this.flameOffsets.length);
            this.flameAnimations[flameIndex].speed = 2.0 + Math.random() * 2.0;
            this.flameAnimations[flameIndex].intensity = 0.2 + Math.random() * 0.3;
        }
    }
    
    /**
     * Renders the fire effect
     */
    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        
        // Disable lighting for additive blending effect
        this.scene.gl.disable(this.scene.gl.LIGHTING);
        
        // Set up alpha blending
        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);
        this.scene.gl.depthMask(false);
        
        // Activate custom shader
        this.scene.setActiveShader(this.shader);
        this.colorTexture.bind(0);
        this.fireMaterial.apply();
        
        // Render each flame
        for (let i = 0; i < this.flameOffsets.length; i++) {
            this.scene.pushMatrix();
            
            const offset = this.flameOffsets[i];
            const scale = this.flameScales[i];
            const anim = this.flameAnimations[i];
            
            // Position and rotate each flame
            this.scene.translate(offset.x, offset.y, offset.z);
            this.scene.rotate(anim.phase, 0, 1, 0);
            this.scene.scale(scale.x, scale.y, scale.z);
            
            // Set individual flame animation parameters
            this.shader.setUniformsValues({
                waveSpeed: anim.speed,
                waveIntensity: anim.intensity,
                phaseOffset: anim.phase
            });
            
            // Render flame geometry
            this.flameGeometry.display();
            
            this.scene.popMatrix();
        }
        
        // Restore rendering state
        this.scene.gl.depthMask(true);
        this.scene.gl.disable(this.scene.gl.BLEND);
        this.scene.gl.enable(this.scene.gl.LIGHTING);
        
        // Restore default shader
        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.popMatrix();
    }
}