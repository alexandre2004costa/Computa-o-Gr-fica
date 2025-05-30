import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MySphere } from '../figures/MySphere.js';
import { MyRotor } from './MyRotor.js';
import { MyLandingBase } from './MyLandingBase.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MyCabin } from './MyCabin.js';
import { MyWaterSystem } from './MyWaterSystem.js';

/**
 * MyHeli - A 3D helicopter simulation class
 * Handles helicopter physics, animations, states, and water collection/dropping mechanics
 */
export class MyHeli extends CGFobject {
    constructor(scene, pos, orientation, x_vel, z_vel) {
        super(scene);
        
        // Initialize helicopter properties
        this.initializeBaseDimensions();
        this.initializePositionAndMovement(pos, orientation, x_vel, z_vel);
        this.initializePhysicsAndControls();
        this.initializeAnimationStates();
        this.initializeComponentConstants();
        this.initComponents(scene);
    }

    // =============================================
    // INITIALIZATION METHODS
    // =============================================

    /**
     * Set up basic helicopter dimensions based on length
     */
    initializeBaseDimensions() {
        this.length = 10;
        this.width = this.length * 0.3;
        this.height = this.length * 0.5;
        this.heightAboveBuilding = 20;
    }

    /**
     * Initialize position, velocity, and orientation
     */
    initializePositionAndMovement(pos, orientation, x_vel, z_vel) {
        this.position = { ...pos };
        this.velocity = { x: x_vel, y: 0, z: z_vel };
        this.orientation = orientation;
        console.log(pos);
        this.cruisingAltitude = this.scene.heliPortPosition.y + this.heightAboveBuilding;
    }

    /**
     * Set up physics parameters and control speeds
     */
    initializePhysicsAndControls() {
        // Movement parameters
        this.speed = 0;
        this.maxSpeed = 0.01;
        this.rotationSpeed = 0.001;
        this.descentSpeed = 0.003;
        this.turnSpeed = 0.05;

        // Tilt mechanics for realistic helicopter movement
        this.tiltSpeed = 0.1;
        this.tiltAngle = 0;
        this.targetTiltAngle = 0;
        this.maxTiltAngle = Math.PI / 12;

        // Control flags
        this.rotorsActive = false;
        this.isRotating = false;
        this.targetOrientation = 0;
        this.Lpressed = false;
        this.movingToHeliport = false;
        this.isReleasingWater = false;
        this.reached20Percent = false;
    }

    /**
     * Define helicopter animation states
     */
    initializeAnimationStates() {
        this.states = {
            LANDED: 'landed',
            TAKING_OFF: 'taking_off',
            CRUISING: 'cruising',
            LANDING: 'landing',
            WATER_LOADING: 'water_loading'
        };
        this.currentState = this.states.LANDED;
    }

    /**
     * Define component dimensions and positioning constants
     */
    initializeComponentConstants() {
        // Main body specifications
        this.MAIN_BODY = {
            radius: this.width,
            slices: 32,
            stacks: 32,
            scale: { x: 1.5, y: 1.0, z: 0.7 }
        };

        // Main rotor specifications
        this.ROTOR = {
            mainSize: this.length / 2,
            bladeCount: 5,
            connector: {
                height: this.height * 0.25,
                radius: this.width * 0.02
            },
            topCylinder: {
                radius: this.width * 0.1
            }
        };

        // Cabin positioning
        this.CABIN_OFFSET = {
            x: this.width,
            y: this.width / 1.6,
            z: 0
        };

        // Tail and tail rotor specifications
        this.TAIL = {
            scale: 5,
            height: this.width / 6,
            radius: {
                bottom: this.width * 0.1,
                top: this.width * 0.02
            },
            connector: {
                bottom: this.width * 0.09,
                top: this.width * 0.03
            },
            rotor: {
                offset: this.width * 0.3,
                scale: { x: 0.015, y: 0.05, z: 0.1 }
            }
        };

        // Light positions for blinking navigation lights
        this.lightPositions = [
            { x: -this.width * 1.2, z: -this.width * 0.4 },
            { x: this.width * 2.7, z: -this.width * 0.5 },
            { x: -this.width * 1.2, z: this.width * 0.4 },
            { x: this.width * 2.7, z: this.width * 0.5 }
        ];
    }

    // =============================================
    // COMPONENT INITIALIZATION
    // =============================================

    /**
     * Initialize all 3D components and materials
     */
    initComponents(scene) {
        // Create geometric components
        this.createGeometricComponents(scene);
        
        // Initialize visual materials
        this.initMaterials(scene);
        
        // Set up additional systems
        this.backWingsAngle = 0;
        this.landingBase = new MyLandingBase(scene, this.width * 0.7, this.height / 3, this.bucketEmptyMaterial, this.bucketFullMaterial);
        this.light = new MySphere(scene, { radius: 0.3, slices: 16, stacks: 16 });
        
        // Initialize water system for water dropping mechanics
        this.waterSystem = new MyWaterSystem(this.scene);
        this.waterSystem.setGroundLevel(0);
    }

    /**
     * Create all geometric 3D components
     */
    createGeometricComponents(scene) {
        // Main helicopter body
        this.mainBody = new MySphere(scene, {
            radius: this.MAIN_BODY.radius,
            slices: this.MAIN_BODY.slices,
            stacks: this.MAIN_BODY.stacks
        });

        // Cockpit cabin
        this.cabin = new MyCabin(scene, this.width);
        
        // Tail rotor wings
        this.backWings = new MySphere(scene, {
            radius: this.width,
            slices: 16,
            stacks: 16
        });

        // Tail boom
        this.tail = new MyCone(scene, 16, 
            this.TAIL.radius.bottom, 
            this.TAIL.radius.top, 
            true, true);

        // Main rotor assembly
        this.helice = new MyRotor(scene, 
            this.ROTOR.mainSize, 
            this.ROTOR.bladeCount);

        // Rotor mast connector
        this.rotorConnector = new MyCone(scene, 16,
            this.ROTOR.connector.radius,
            this.ROTOR.connector.radius,
            false, false);

        // Top rotor hub
        this.topCylinder = new MyCone(scene, 16,
            this.ROTOR.topCylinder.radius,
            this.ROTOR.topCylinder.radius,
            true, true);

        // Tail connector
        this.topConnectBack = new MyCone(scene, 16,
            this.TAIL.connector.bottom,
            this.TAIL.connector.top,
            true, false);
    }

    /**
     * Initialize all visual materials and textures
     */
    initMaterials(scene) {
        // Dark red metallic body material
        this.bodyMaterial = new CGFappearance(scene);
        this.bodyMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.bodyMaterial.setDiffuse(0.8, 0.2, 0.2, 1);
        this.bodyMaterial.setSpecular(0.5, 0.2, 0.2, 1);
        this.bodyMaterial.setShininess(30);
        this.bodyMaterial.loadTexture('images/red.jpg');

        // Cockpit visor material
        this.visorMaterial = new CGFappearance(scene);
        this.visorMaterial.setAmbient(0.55, 0.55, 0.55, 1);
        this.visorMaterial.setDiffuse(0.1, 0.1, 0.1, 1);
        this.visorMaterial.setSpecular(0.8, 0.8, 0.8, 1);
        this.visorMaterial.setShininess(100);

        // Semi-transparent window material
        this.windowMaterial = new CGFappearance(scene);
        this.windowMaterial.setAmbient(0.4, 0.4, 0.4, 0.3);
        this.windowMaterial.setDiffuse(0.2, 0.2, 0.2, 0.2);
        this.windowMaterial.setSpecular(0.8, 0.8, 0.8, 0.5);
        this.windowMaterial.setShininess(200);
        this.windowMaterial.loadTexture('images/red.jpg');

        // Rotor blade material with texture
        this.rotorMaterial = new CGFappearance(scene);
        this.rotorMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.rotorMaterial.setDiffuse(0.7, 0.7, 0.7, 1);
        this.rotorMaterial.setSpecular(0.5, 0.5, 0.5, 1);
        this.rotorMaterial.setShininess(30);
        this.rotorMaterial.loadTexture('images/rotor.png');
        this.rotorMaterial.setTextureWrap('REPEAT', 'REPEAT');

        // Navigation light material with emissive properties
        this.lightMaterial = new CGFappearance(scene);
        this.lightMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.lightMaterial.setDiffuse(0.2, 0.2, 0.2, 1);
        this.lightMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.lightMaterial.setShininess(10);
    }

    // =============================================
    // RENDERING AND DISPLAY
    // =============================================

    /**
     * Main display method - renders the complete helicopter
     */
    display(t) {
        this.scene.pushMatrix();
        
        // Apply global transformations
        this.applyGlobalTransformations();
        
        // Render all helicopter components
        this.renderMainBody();
        this.renderCabin();
        this.renderTailAssembly();
        this.renderRotorAssembly();
        this.renderLandingGear();
        this.renderNavigationLights(t);
        
        this.scene.popMatrix();
        
        // Render water system (independent of helicopter transformations)
        this.waterSystem.display();
    }

    /**
     * Apply position, rotation, and tilt transformations
     */
    applyGlobalTransformations() {
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        this.scene.rotate(this.orientation, 0, 1, 0);
        this.scene.rotate(this.tiltAngle, 0, 0, 1);
        this.scene.scale(0.3, 0.3, 0.3);
    }

    /**
     * Render the main helicopter body
     */
    renderMainBody() {
        this.bodyMaterial.apply();
        this.scene.pushMatrix();
        this.scene.scale(this.MAIN_BODY.scale.x, this.MAIN_BODY.scale.y, this.MAIN_BODY.scale.z);
        this.texture?.bind();
        this.mainBody.display();
        this.scene.popMatrix();

        // Render body-to-tail connector
        this.scene.pushMatrix();
        this.scene.translate(0, this.width / 1.6, 0);
        this.scene.rotate(Math.PI / 2 + Math.PI / 15, 0, 0, 1);
        this.scene.scale(6, 6, 10);
        this.topConnectBack.display();
        this.scene.popMatrix();
    }

    /**
     * Render the cockpit cabin
     */
    renderCabin() {
        this.scene.pushMatrix();
        this.scene.translate(this.CABIN_OFFSET.x, this.CABIN_OFFSET.y, this.CABIN_OFFSET.z);
        this.cabin.display(this.bodyMaterial, this.visorMaterial);
        this.scene.popMatrix();
    }

    /**
     * Render tail boom and tail rotor assembly
     */
    renderTailAssembly() {
        this.scene.pushMatrix();
        {
            // Position and orient tail boom
            this.scene.translate(-this.width, this.TAIL.height, 0);
            this.scene.rotate(Math.PI / 2, 0, 0, 1);
            this.scene.scale(this.TAIL.scale, this.TAIL.scale, this.TAIL.scale);
            this.tail.display();

            // Render tail rotor
            this.renderTailRotor();
        }
        this.scene.popMatrix();
    }

    /**
     * Render the tail rotor with dual blade configuration
     */
    renderTailRotor() {
        this.scene.pushMatrix();
        {
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            this.rotorMaterial.apply();
            
            // First set of rotor blades
            this.scene.pushMatrix();
            {
                this.scene.translate(0, 0, this.TAIL.rotor.offset);
                this.scene.rotate(this.backWingsAngle, 0, 0, 1);
                this.scene.rotate(Math.PI / 2, 1, 0, 0);
                this.scene.scale(
                    this.TAIL.rotor.scale.x,
                    this.TAIL.rotor.scale.y,
                    this.TAIL.rotor.scale.z
                );
                this.backWings.display();
            }
            this.scene.popMatrix();

            // Second set of rotor blades (perpendicular)
            this.scene.pushMatrix();
            {
                this.scene.translate(0, 0, this.TAIL.rotor.offset);
                this.scene.rotate(Math.PI / 2, 0, 1, 0);
                this.scene.rotate(Math.PI / 2, 0, 0, 1);
                this.scene.rotate(this.backWingsAngle, 0, 1, 0);
                this.scene.scale(
                    this.TAIL.rotor.scale.x,
                    this.TAIL.rotor.scale.y,
                    this.TAIL.rotor.scale.z
                );
                this.backWings.display();
            }
            this.scene.popMatrix();
        }
        this.scene.popMatrix();
    }

    /**
     * Render main rotor assembly (mast, hub, and blades)
     */
    renderRotorAssembly() {
        this.bodyMaterial.apply();
        
        // Rotor mast
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6, 0);
        this.scene.scale(1, this.ROTOR.connector.height, 1);
        this.rotorConnector.display();
        this.scene.popMatrix();

        // Main rotor blades
        this.rotorMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6 + this.ROTOR.connector.height, 0);
        this.helice.display();
        this.scene.popMatrix();

        // Rotor hub
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.35 + this.ROTOR.connector.height, 0);
        this.scene.scale(1.5, this.ROTOR.connector.height * 0.3, 1.5);
        this.topCylinder.display();
        this.scene.popMatrix();
    }

    /**
     * Render landing gear and water bucket
     */
    renderLandingGear() {
        this.scene.pushMatrix();
        this.scene.translate(0, -this.height * 0.7, 0);
        this.landingBase.display();
        this.scene.popMatrix();
    }

    /**
     * Render blinking navigation lights
     */
    renderNavigationLights(t) {
        for (let i = 0; i < 4; i++) {
            const pos = this.lightPositions[i];

            this.scene.pushMatrix();
            this.scene.translate(pos.x, 0, pos.z);

            // Calculate blinking intensity based on movement
            var emissiveIntensity = 0;
            if (this.velocity.x > 0 || this.velocity.y > 0 || this.velocity.z > 0) {
                emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 0.005);
            }

            this.lightMaterial.setEmission(emissiveIntensity, emissiveIntensity, emissiveIntensity, 1);
            this.lightMaterial.apply();
            
            // Alternate light orientation
            if (i % 2 == 0) {
                this.scene.rotate(-Math.PI / 3, 0, 0, 1);
            }
            this.scene.scale(1, 3, 1);
            
            this.light.display();
            this.scene.popMatrix();
        }
    }

    // =============================================
    // UPDATE AND PHYSICS
    // =============================================

    /**
     * Main update method - handles physics, animations, and state management
     */
    update(t, speedFactor) {
        // Update bucket height limit
        
        
        // Update water system
        this.waterSystem.update(t);
        this.handleWaterRelease(t);
        
        // Update rotor animations
        this.updateRotors(t);
        
        // Handle state-based behaviors
        this.updateStateMachine(t, speedFactor);
        
        // Update tilt animation
        this.updateTiltAnimation();
        
        // Apply physics movement
        this.applyPhysicsMovement(t);
    }

    updateHeliStatus(maxBucketHeight,
          numBucketConnectors,
          numHeliBlades,
          heightAboveBuilding,
          maxSpeed,
          rotationSpeed,
          descentSpeed,
          turnSpeed){

          this.landingBase.maxBucketHeight = this.landingBase.height * maxBucketHeight;
          this.landingBase.bucket.numConnectors = numBucketConnectors; 
          this.numHeliBlades = this.helice.numBlades = numHeliBlades;
          this.heightAboveBuilding = heightAboveBuilding;
          this.cruisingAltitude = this.scene.heliPortPosition.y + heightAboveBuilding;
          this.maxSpeed = maxSpeed;
          this.rotationSpeed = rotationSpeed;
          this.descentSpeed = descentSpeed;
          this.turnSpeed = turnSpeed;

    }

    /**
     * Handle water release mechanics during flight
     */
    handleWaterRelease(t) {
        if (this.isReleasingWater && this.waterSystem.isActive) {
            this.landingBase.bucket.emptyBucket(t);
         /*   this.scene.translate(0, -this.height * 0.7, 0);

        -this.landingBase.bucketHeight */
            const bucketWorldPos = {
                x: this.position.x,
                y: this.position.y - this.landingBase.bucketHeight ** 0.55 ,
                z: this.position.z
            };
            this.waterSystem.setSource(
                bucketWorldPos.x,
                bucketWorldPos.y,
                bucketWorldPos.z,
                this.velocity.x * 0.5,
                this.velocity.z * 0.5
            );
        }
    }

    /**
     * Update rotor animations when active
     */
    updateRotors(t) {
        if (this.rotorsActive) {
            this.helice.update(t);
            this.backWingsAngle += 0.4;
        }
    }

    /**
     * Handle state machine transitions and behaviors
     */
    updateStateMachine(t, speedFactor) {
        switch (this.currentState) {
            case this.states.LANDED:
                return; // No updates needed when landed
            case this.states.TAKING_OFF:
                this.takingOff(t, speedFactor);
                break;
            case this.states.LANDING:
                this.landing(t, speedFactor);
                break;
        }
    }

    /**
     * Smooth tilt animation for realistic helicopter movement
     */
    updateTiltAnimation() {
        if (this.tiltAngle !== this.targetTiltAngle) {
            const tiltDiff = this.targetTiltAngle - this.tiltAngle;
            if (Math.abs(tiltDiff) < 0.01) {
                this.tiltAngle = this.targetTiltAngle;
            } else {
                this.tiltAngle += tiltDiff * this.tiltSpeed;
            }
        }
    }


    constrainHelicopter() {
        const HELICOPTER_BOUNDS = {
            MAX_HORIZONTAL_DISTANCE: 120,
            MIN_X: -120,
            MAX_X: 120,
            MIN_Z: -120, 
            MAX_Z: 120,
            
            MIN_HEIGHT: 3,  
            MAX_HEIGHT: 90,  
        };
        const pos = this.position;
        const horizontalDistance = Math.sqrt(pos.x * pos.x + pos.z * pos.z);
        
        if (horizontalDistance > HELICOPTER_BOUNDS.MAX_HORIZONTAL_DISTANCE) {
            const scale = HELICOPTER_BOUNDS.MAX_HORIZONTAL_DISTANCE / horizontalDistance;
            this.position.x *= scale;
            this.position.z *= scale;
        }
        
        this.position.y = Math.max(HELICOPTER_BOUNDS.MIN_HEIGHT, 
                        Math.min(HELICOPTER_BOUNDS.MAX_HEIGHT, pos.y));
    }

    /**
     * Apply physics-based position updates
     */
    applyPhysicsMovement(t) {
        this.position.x += this.velocity.x * t;
        this.position.y += this.velocity.y * t;
        this.position.z += this.velocity.z * t;
        this.constrainHelicopter();
    }

    

    // =============================================
    // MOVEMENT CONTROLS
    // =============================================

    /**
     * Handle helicopter acceleration and deceleration
     * @param {number} v - Acceleration value (positive = forward, negative = backward)
     */
    accelerate(v) {
        if (this.currentState === this.states.CRUISING) {
            this.speed = Math.max(
                -this.maxSpeed * this.scene.speedFactor,
                Math.min(this.maxSpeed * this.scene.speedFactor, this.speed + v)
            );
            this.updateVelocity();

            // Update tilt based on acceleration direction
            if (v > 0) {
                this.targetTiltAngle = -this.maxTiltAngle; // Tilt forward
            } else if (v < 0) {
                this.targetTiltAngle = this.maxTiltAngle;  // Tilt backward
            } else {
                this.targetTiltAngle = 0; // Level out
            }
        }
    }

    /**
     * Handle helicopter turning
     * @param {number} v - Turn rate (positive = right, negative = left)
     */
    turn(v) {
        if (this.currentState !== this.states.LANDING) {
            this.orientation += v * this.turnSpeed;
            this.updateVelocity();
        }
    }

    /**
     * Update velocity components based on current orientation and speed
     */
    updateVelocity() {
        this.velocity.z = -Math.sin(this.orientation) * this.speed;
        this.velocity.x = Math.cos(this.orientation) * this.speed;
    }

    // =============================================
    // STATE CONTROL METHODS
    // =============================================

    /**
     * Initiate takeoff sequence
     */
    takeOff() {
        if (this.currentState === this.states.LANDED || this.currentState === this.states.WATER_LOADING) {
            this.rotorsActive = true;
            this.currentState = this.states.TAKING_OFF;
        }
    }

    /**
     * Initiate landing sequence (only if bucket is empty)
     */
    land() {
        if (this.currentState === this.states.CRUISING && this.landingBase.bucket.isEmpty) {
            this.currentState = this.states.LANDING;
            this.targetTiltAngle = 0;
            this.speed = 0;
        }
    }

    /**
     * Check if helicopter is positioned over the lake
     * @returns {boolean} True if over lake area
     */
    inLake() {
        return (this.position.x >= -75 && this.position.x <= -50 && 
                this.position.z >= -20 && this.position.z <= 20);
    }

    // =============================================
    // STATE BEHAVIOR IMPLEMENTATIONS
    // =============================================

    /**
     * Handle takeoff behavior - gradual ascent with bucket deployment
     */
    takingOff(t, speedFactor) {
        if (this.position.y + this.velocity.y * t < this.cruisingAltitude) {
            this.velocity.y = this.descentSpeed * speedFactor;

            // Check if reached 20% of takeoff altitude
            const twentyPercentAltitude = this.scene.heliPortPosition.y + 0.2 * this.heightAboveBuilding;
            if (!this.reached20Percent && this.position.y >= twentyPercentAltitude) {
                this.reached20Percent = true;
            }

            // Deploy bucket gradually during takeoff
            if (this.landingBase.bucketHeight < this.landingBase.maxBucketHeight && this.reached20Percent) {
                const remainingHeli = this.cruisingAltitude - this.position.y;
                const diff = this.heightAboveBuilding / 5;
                
                if (this.position.y >= this.scene.heliPortPosition.y + diff) {
                    this.landingBase.showBucket = true;
                }
                
                const stepsToTop = Math.ceil(remainingHeli / 0.5);
                const remainingBucket = this.landingBase.maxBucketHeight - this.landingBase.bucketHeight;
                const bucketIncrement = stepsToTop > 0 ? remainingBucket / stepsToTop : 0;
                
                this.landingBase.bucketHeight += bucketIncrement;
                if (this.landingBase.bucketHeight > this.landingBase.maxBucketHeight) {
                    this.landingBase.bucketHeight = this.landingBase.maxBucketHeight;
                }
                
                this.landingBase.scale = this.landingBase.bucketHeight * 0.5;
            }
        } else {
            // Reached cruising altitude
            this.currentState = this.states.CRUISING;
            this.velocity.y = 0;
            this.position.y = this.cruisingAltitude;
            this.landingBase.bucketHeight = this.landingBase.maxBucketHeight;
            this.landingBase.scale = this.landingBase.bucketHeight * 0.5;
            this.reached20Percent = false;
        }
    }

    /**
     * Handle landing behavior - either water collection or return to heliport
     */
    landing(t, speedFactor) {
        if (this.inLake() && this.landingBase.bucket.isEmpty && !this.movingToHeliport) {
            this.descendOverLake(t, speedFactor);
        } else if (this.landingBase.bucket.isEmpty) {
            this.moveToHeliport(t, speedFactor);
        } else {
            this.currentState = this.states.CRUISING;
        }
    }

    /**
     * Handle descent over lake for water collection
     */
    descendOverLake(t, speedFactor) {
        console.log("Descending over the lake...");
        this.velocity.x = 0;
        this.velocity.z = 0;
        const descentSpeed = this.descentSpeed * speedFactor;
        
        if (this.position.y - this.landingBase.bucketHeight ** 0.4 + this.velocity.y * t > 0) {
            this.velocity.y = -descentSpeed;
        } else {
            // Reached water level - fill bucket
            this.currentState = this.states.WATER_LOADING;
            this.landingBase.bucket.isEmpty = false;
            this.landingBase.bucket.setWaterLevel(1);
            this.position.y = this.landingBase.bucketHeight ** 0.4;
            this.rotorsActive = false;
            this.velocity.y = 0;
        }
    }

/**
     * Moves the helicopter to the heliport position with smooth approach and landing
     * @param {number} t - Delta time for frame-rate independent movement
     * @param {number} speedFactor - Multiplier for movement speeds
     */
    moveToHeliport(t, speedFactor) {
        console.log("Moving to heliport...");
        
        // Set target position and movement state
        const target = {... this.scene.heliPortPosition};
        this.movingToHeliport = true;
        
        // Calculate distance and direction to target
        const dx = target.x - this.position.x;
        const dz = target.z - this.position.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        // Apply speed factor to all movement parameters
        const moveSpeed = this.maxSpeed * speedFactor; 
        const rotationSpeed = this.rotationSpeed * speedFactor; 
        const descentSpeed = this.descentSpeed * speedFactor; 
        
        // === ROTATION PHASE ===
        // Calculate target orientation (face the heliport)
        this.targetOrientation = Math.atan2(dx, dz) - Math.PI/2;
        const angleDiff = Math.abs(this.targetOrientation - this.orientation);
        
        // First rotate to face the target before moving
        if (angleDiff > 0.1) {
            this.isRotating = true;
            
            // Calculate shortest rotation path 
            let rotationDiff = this.targetOrientation - this.orientation;
            if (rotationDiff > Math.PI) {
                rotationDiff -= 2 * Math.PI;
            } else if (rotationDiff < -Math.PI) {
                rotationDiff += 2 * Math.PI;
            }
            
            // Apply rotation step
            const rotationStep = Math.sign(rotationDiff) * rotationSpeed * t;
            
            if (Math.abs(rotationStep) > Math.abs(rotationDiff)) {
                // Snap to target if we'd overshoot
                this.orientation = this.targetOrientation;
            } else {
                this.orientation += rotationStep;
            }
            
            // Stop horizontal movement while rotating
            this.velocity.x = 0;
            this.velocity.z = 0;
            return;
        } else {
            this.isRotating = false;
        }
        
        // === HORIZONTAL MOVEMENT PHASE ===
        // Calculate adaptive approach distance based on height difference
        const heightDiff = Math.abs(this.position.y - target.y);
        const baseApproachDistance = 0.5;
        const heightFactor = Math.min(heightDiff / 10, 0.5); 
        const adaptiveApproachDistance = baseApproachDistance + heightFactor;

        if (distance > adaptiveApproachDistance) {
            // Move towards target with smooth deceleration
            const dirX = dx / distance;
            const dirZ = dz / distance;
            
            // Smooth slowdown as we approach
            let speedMultiplier = 1.0;
            const slowDownDistance = adaptiveApproachDistance * 5;
            if (distance < slowDownDistance) {
                const slowDownFactor = distance / slowDownDistance;
                speedMultiplier = Math.max(0.1, slowDownFactor**2);
            }
            
            // Apply horizontal velocity
            this.velocity.x = dirX * moveSpeed * speedMultiplier;
            this.velocity.z = dirZ * moveSpeed * speedMultiplier;
            
        } else {
            // === LANDING PHASE ===
            // Stop horizontal movement and snap to exact position
             const lerpFactor = 0.15; 
            
            // Smooth lerp to exact position
            const targetX = this.scene.heliPortPosition.x;
            const targetZ = this.scene.heliPortPosition.z;
            
            this.position.x += (targetX - this.position.x) * lerpFactor;
            this.position.z += (targetZ - this.position.z) * lerpFactor;
            
            this.velocity.x *= 0.8; 
            this.velocity.z *= 0.8;
            
            const finalDistance = Math.sqrt(
                Math.pow(this.position.x - targetX, 2) + 
                Math.pow(this.position.z - targetZ, 2)
            );
            
            if (finalDistance < 0.1) {
                this.velocity.x = 0;
                this.velocity.z = 0;
                this.position.x = targetX;
                this.position.z = targetZ;
            }

            // Handle vertical descent and bucket retraction
            const landingOffset = 5; // Height offset to hide bucket a bit earlier
            
            if (this.position.y + this.velocity.y * t > target.y) {
                this.velocity.y = -descentSpeed;
                
                // Prevent falling below ground
                if (this.position.y < target.y) {
                    this.position.y = target.y;
                }

                // Gradually retract bucket during descent
                if (this.landingBase.bucketHeight > 0) {
                    const heightDiff = this.position.y - target.y - landingOffset;
                    const proportion = Math.min(1, heightDiff / 10);
                    
                    this.landingBase.bucketHeight = this.landingBase.maxBucketHeight * proportion;
                    this.landingBase.scale = this.landingBase.bucketHeight * 0.5;
                } else {
                    // Hide bucket when fully retracted
                    this.landingBase.showBucket = false;
                }
                
            } else {
                // === LANDING COMPLETE ===
                // Finalize landing position and state
                this.position.y = target.y;
                this.velocity.y = 0;
                this.currentState = this.states.LANDED;
                this.rotorsActive = false;
                
                // Reset bucket and movement flags
                this.landingBase.showBucket = false;
                this.movingToHeliport = false;
                this.landingBase.bucketHeight = 0;
                this.landingBase.scale = 0;
            }
        }
    }

    /**
     * Releases water from the helicopter's bucket with animated bucket rotation
     * Includes water physics system activation and bucket state management
     */
    throwWater() {
        // Only proceed if bucket has water and isn't already releasing
        if (!this.landingBase.bucket.isEmpty && !this.isReleasingWater) {
            
            this.isReleasingWater = true;

            // Calculate world position for water release point
            const bucketWorldPos = {
                x: this.position.x,
                y: this.position.y - this.landingBase.bucketHeight ** 0.55,
                z: this.position.z 
            };

            // Initialize water system with release position and helicopter velocity
            this.waterSystem.setSource(
                bucketWorldPos.x, 
                bucketWorldPos.y, 
                bucketWorldPos.z,
                this.velocity.x * 0.5,  // Inherit some helicopter momentum
                this.velocity.z * 0.5
            );

            // === BUCKET ANIMATION SETUP ===
            const rotationStep = Math.PI / 180;  // 1 degree per step
            const interval = 10;                 // Animation interval
            const totalSteps = 180 / (rotationStep * (1000 / interval)); 

            let steps = 0;

            // === FORWARD ROTATION ANIMATION ===
            const rotateBucketForward = setInterval(() => {
                if (steps < totalSteps) {
                    this.landingBase.bucketRotation += rotationStep;
                    steps++;
                    
                    // Start water flow at 30% of rotation
                    if (steps === Math.floor(totalSteps * 0.3) && !this.waterSystem.isActive) {
                        console.log("Starting water flow...");
                        this.waterSystem.startWaterFlow(2000); // 2 second duration
                    }
                    
                } else {
                    // === BACKWARD ROTATION ANIMATION ===
                    clearInterval(rotateBucketForward);
                    steps = 0;
                    
                    const rotateBucketBackward = setInterval(() => {
                        if (steps < totalSteps) {
                            this.landingBase.bucketRotation -= rotationStep;
                            steps++;
                        } else {
                            // === ANIMATION COMPLETE ===
                            clearInterval(rotateBucketBackward);
                            
                            // Reset bucket state
                            this.landingBase.bucketRotation = 0; 
                            this.isReleasingWater = false;
                            this.landingBase.bucket.isEmpty = true; 
                        }
                    }, interval);
                }
        
            }, interval);
            
        } else {
            console.log("Bucket is empty or already releasing water.");
        }
    }

    /**
     * Resets the helicopter to its initial state at the heliport
     * Clears all movement, rotation, and water system states
     */
    reset() {
        // === POSITION AND MOVEMENT RESET ===
        this.position = {... this.scene.heliPortPosition};
        this.orientation = 0;
        this.velocity = { x: 0, y : 0, z: 0 };
        this.speed = 0;
        this.cruisingAltitude = this.scene.heliPortPosition.y + this.heightAboveBuilding;
        
        // === STATE RESET ===
        this.currentState = this.states.LANDED;
        this.rotorsActive = false;
        this.movingToHeliport = false;
        this.isRotating = false;
        this.isReleasingWater = false;
        this.Lpressed = false; 
        this.reached20Percent = false;
        
        // === ROTATION AND TILT RESET ===
        this.tiltAngle = 0;             
        this.targetTiltAngle = 0;           
        this.targetOrientation = 0;
        
        // === BUCKET SYSTEM RESET ===
        this.landingBase.showBucket = false;
        this.landingBase.bucketRotation = 0;
        this.landingBase.bucketHeight = 0;
        this.landingBase.scale = 0;
        this.landingBase.bucket.isEmpty = true;
        this.landingBase.bucket.setWaterLevel(0);
        
        // === WATER SYSTEM RESET ===
        this.waterSystem.clear();
    }
}