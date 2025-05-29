import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MySphere } from '../figures/MySphere.js';
import { MyRotor } from './MyRotor.js';
import { MyLandingBase } from './MyLandingBase.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MyCabin } from './MyCabin.js';
import { MyWaterSystem } from './MyWaterSystem.js';

export class MyHeli extends CGFobject {
    constructor(scene, pos, orientation, x_vel, z_vel) {
        super(scene);
        
        // Base dimensions
        this.length = 10;
        this.width = this.length * 0.3;
        this.height = this.length * 0.5;
        this.heightAboveBuilding = 20;
        this.cruisingAltitude = pos.y + this.heightAboveBuilding;

        // Position and movement properties
        this.position = {... pos};
        this.velocity = { x: x_vel, y : 0, z: z_vel};
        this.orientation = orientation;
        
        this.rotorsActive = false;
        this.Lpressed = false; 
        this.movingToHeliport = false;

        this.isRotating = false;
        this.targetOrientation = 0;

        this.speed = 0;
        this.maxSpeed = 0.01;
        this.rotationSpeed = 0.001;
        this.descentSpeed = 0.003;
        this.turnSpeed = 0.05;

        this.tiltSpeed = 0.1; 
        this.tiltAngle = 0;             
        this.targetTiltAngle = 0;     
        this.maxTiltAngle = Math.PI/12; 


        // Animation states
        this.states = {
            LANDED: 'landed',
            TAKING_OFF: 'taking_off',
            CRUISING: 'cruising',
            LANDING: 'landing',
            WATER_LOADING: 'water_loading'
        };
        this.currentState = this.states.LANDED;

        // Component constants
        this.MAIN_BODY = {
            radius: this.width,
            slices: 32,
            stacks: 32,
            scale: {
                x: 1.5,
                y: 1.0,
                z: 0.7
            }
        };

        this.ROTOR = {
            mainSize: this.length/2,
            bladeCount: 5,
            connector: {
                height: this.height * 0.25,
                radius: this.width * 0.02
            },
            topCylinder: {
                radius: this.width * 0.1
            }
        };

        this.CABIN_OFFSET = {
            x: this.width,
            y: this.width/1.6,
            z: 0
        };

        this.TAIL = {
            scale: 5,
            height: this.width/6,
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
                scale: {
                    x: 0.015,
                    y: 0.05,
                    z: 0.1
                }
            }
        };

            
        this.initComponents(this.scene);
    }

    initComponents(scene) {

        this.mainBody = new MySphere(scene, {
            radius: this.MAIN_BODY.radius,
            slices: this.MAIN_BODY.slices,
            stacks: this.MAIN_BODY.stacks
        });

        this.cabin = new MyCabin(scene, this.width);
        
        this.backWings = new MySphere(scene, {
            radius: this.width,
            slices: 16,
            stacks: 16
        });

        this.tail = new MyCone(scene, 16, 
            this.TAIL.radius.bottom, 
            this.TAIL.radius.top, 
            true, true);

        this.helice = new MyRotor(scene, 
            this.ROTOR.mainSize, 
            this.ROTOR.bladeCount);

        this.rotorConnector = new MyCone(scene, 16,
            this.ROTOR.connector.radius,
            this.ROTOR.connector.radius,
            false, false);

        this.topCylinder = new MyCone(scene, 16,
            this.ROTOR.topCylinder.radius,
            this.ROTOR.topCylinder.radius,
            true, true);

        this.topConnectBack = new MyCone(scene, 16,
            this.TAIL.connector.bottom,
            this.TAIL.connector.top,
            true, false);

        this.lightPositions = [
            { x: -this.width*1.2 ,z: -this.width*0.4 },
            { x:this.width*2.7 , z: -this.width*0.5  },
            { x: -this.width*1.2 ,z:this.width*0.4  },
            { x:this.width*2.7 , z:this.width*0.5 }
        ];
        


        // Initialize materials
        this.initMaterials(scene);
        this.backWingsAngle = 0;
        this.landingBase = new MyLandingBase(scene, this.width * 0.7, this.height/3, this.bucketEmptyMaterial, this.bucketFullMaterial);
        
        this.light = new MySphere(scene, { radius: 0.3, slices: 16, stacks: 16 });

        this.waterSystem = new MyWaterSystem(this.scene);
        this.waterSystem.setGroundLevel(0);
    }

    initMaterials(scene) {
        // Dark red body
        this.bodyMaterial = new CGFappearance(scene);
        this.bodyMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.bodyMaterial.setDiffuse(0.8, 0.2, 0.2, 1);
        this.bodyMaterial.setSpecular(0.5, 0.2, 0.2, 1);
        this.bodyMaterial.setShininess(30);
        this.bodyMaterial.loadTexture('images/red.jpg');

        this.visorMaterial = new CGFappearance(scene);
        this.visorMaterial.setAmbient(0.55, 0.55, 0.55, 1);
        this.visorMaterial.setDiffuse(0.1, 0.1, 0.1, 1);
        this.visorMaterial.setSpecular(0.8, 0.8, 0.8, 1);
        this.visorMaterial.setShininess(100);

        // Glass-like windows
        this.windowMaterial = new CGFappearance(scene);
        this.windowMaterial.setAmbient(0.4, 0.4, 0.4, 0.3);
        this.windowMaterial.setDiffuse(0.2, 0.2, 0.2, 0.2);
        this.windowMaterial.setSpecular(0.8, 0.8, 0.8, 0.5);
        this.windowMaterial.setShininess(200);
        this.windowMaterial.loadTexture('images/red.jpg');

        // Rotor using previous window texture
        this.rotorMaterial = new CGFappearance(scene);
        this.rotorMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.rotorMaterial.setDiffuse(0.7, 0.7, 0.7, 1);
        this.rotorMaterial.setSpecular(0.5, 0.5, 0.5, 1);
        this.rotorMaterial.setShininess(30);
        this.rotorMaterial.loadTexture('images/rotor.png');
        this.rotorMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.lightMaterial = new CGFappearance(scene);
        this.lightMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.lightMaterial.setDiffuse(0.2, 0.2, 0.2, 1);
        this.lightMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.lightMaterial.setShininess(10);
    }

    display(t) {
        this.scene.pushMatrix();
        
        // Position in scene
        
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        this.scene.rotate(this.orientation, 0, 1, 0);
        this.scene.rotate(this.tiltAngle, 0, 0, 1);
        this.scene.scale(0.3,0.3,0.3);

        // Main body
        this.bodyMaterial.apply();

        this.scene.pushMatrix();
        this.scene.scale(this.MAIN_BODY.scale.x, this.MAIN_BODY.scale.y, this.MAIN_BODY.scale.z); 
        this.texture?.bind();
        this.mainBody.display();
        this.scene.popMatrix();

        // TopConnBack
        this.scene.pushMatrix();
        this.scene.translate(0, this.width/1.6, 0);
        this.scene.rotate(Math.PI/2 + Math.PI/15, 0, 0, 1);
        this.scene.scale(6, 6, 10);
        this.topConnectBack.display();
        this.scene.popMatrix();


        // Cabin

        this.scene.pushMatrix();
        this.scene.translate(
            this.CABIN_OFFSET.x,
            this.CABIN_OFFSET.y,
            this.CABIN_OFFSET.z
        );
        this.cabin.display(this.bodyMaterial, this.visorMaterial);
        this.scene.popMatrix();

        // Tail 
        this.scene.pushMatrix();
        {
            this.scene.translate(-this.width, this.TAIL.height, 0);
            this.scene.rotate(Math.PI/2, 0, 0, 1);
            this.scene.scale(this.TAIL.scale, this.TAIL.scale, this.TAIL.scale);
            this.tail.display();

            // Back rotor
            this.scene.pushMatrix();
            {
                this.scene.rotate(-Math.PI/2, 1, 0, 0);
                
                this.rotorMaterial.apply();
                // First wings
                this.scene.pushMatrix();
                {
                    this.scene.translate(0, 0, this.TAIL.rotor.offset);
                    this.scene.rotate(this.backWingsAngle, 0, 0, 1);
                    this.scene.rotate(Math.PI/2, 1, 0, 0);
                    this.scene.scale(
                        this.TAIL.rotor.scale.x,
                        this.TAIL.rotor.scale.y,
                        this.TAIL.rotor.scale.z
                    );
                    this.backWings.display();
                }
                this.scene.popMatrix();

                // Second wings
                this.scene.pushMatrix();
                {
                    this.scene.translate(0, 0, this.TAIL.rotor.offset);
                    this.scene.rotate(Math.PI/2, 0, 1, 0);
                    this.scene.rotate(Math.PI/2, 0, 0, 1);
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
        this.scene.popMatrix();


        // Top connector
        this.bodyMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6, 0);
        this.scene.scale(1, this.ROTOR.connector.height, 1);
        this.rotorConnector.display();
        this.scene.popMatrix();

        // Top rotor
        this.rotorMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6 + this.ROTOR.connector.height, 0);
        this.helice.display();
        this.scene.popMatrix();


        // Top Cone/cylinder
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.35 + this.ROTOR.connector.height, 0);
        this.scene.scale(1.5, this.ROTOR.connector.height * 0.3, 1.5);
        this.topCylinder.display();
        this.scene.popMatrix();

        // landing base
        this.scene.pushMatrix();
        this.scene.translate(0, -this.height * 0.7, 0);
        this.landingBase.display();
        this.scene.popMatrix();


        // Lights
        for (let i = 0; i < 4; i++) {
            const pos = this.lightPositions[i];

            this.scene.pushMatrix();
            this.scene.translate(pos.x, 0, pos.z);  
            var emissiveIntensity = 0;

            if (this.velocity.x > 0 || this.velocity.y > 0 || this.velocity.z > 0) {
                emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 0.005);
            }

            this.lightMaterial.setEmission(emissiveIntensity, emissiveIntensity, emissiveIntensity, 1);
            this.lightMaterial.apply();
            if (i % 2 == 0) {
                this.scene.rotate(-Math.PI / 3, 0, 0, 1);
            }
            this.scene.scale(1, 3, 1);
            
            this.light.display();
            this.scene.popMatrix();
        }

        
        this.scene.popMatrix();
        this.waterSystem.display();
    }

    update(t, maxBucketHeight, speedFactor) {
        this.landingBase.maxBucketHeight = this.landingBase.height * maxBucketHeight;
        this.waterSystem.update(t);

        if (this.isReleasingWater && this.waterSystem.isActive) {
            this.landingBase.bucket.emptyBucket(t);
            const bucketWorldPos = {
                x: this.position.x,
                y: this.position.y - this.landingBase.bucketHeight * 1.6,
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


        // Update rotors
        if (this.rotorsActive) {
            this.helice.update();
            this.backWingsAngle += 0.4;
        }

        // Handle states
        switch (this.currentState) {
            case this.states.LANDED:
                return;
            case this.states.TAKING_OFF:
                this.takingOff(t, speedFactor);
                break;
            case this.states.LANDING:
                this.landing(t, speedFactor);
                break;
        }

        
        if (this.tiltAngle !== this.targetTiltAngle) {
            const tiltDiff = this.targetTiltAngle - this.tiltAngle;
            if (Math.abs(tiltDiff) < 0.01) {
                this.tiltAngle = this.targetTiltAngle;
            } else {
                this.tiltAngle += tiltDiff * this.tiltSpeed;
            }
        }

        this.position.x += this.velocity.x * t;
        this.position.y += this.velocity.y * t;
        this.position.z += this.velocity.z * t;
    }

    // Movement controls
    accelerate(v) {
        if (this.currentState === this.states.CRUISING){
            this.speed = Math.max(-this.maxSpeed * this.scene.speedFactor, Math.min(this.maxSpeed * this.scene.speedFactor, this.speed + v));
            this.updateVelocity();

            if (v > 0) {
                this.targetTiltAngle = -this.maxTiltAngle; // Tilt forward
            } else if (v < 0) {
                this.targetTiltAngle = this.maxTiltAngle;  // Tilt backward
            } else {
                this.targetTiltAngle = 0; 
            }
        }
        
    }

    turn(v) {
        if (this.currentState !== this.states.LANDING) {
            this.orientation += v * this.turnSpeed;
            this.updateVelocity();
        }
    }

    updateVelocity() {
        this.velocity.z = -Math.sin(this.orientation) * this.speed;
        this.velocity.x = Math.cos(this.orientation) * this.speed;
    }

    takeOff() {
        if (this.currentState === this.states.LANDED || this.currentState === this.states.WATER_LOADING) {
            this.rotorsActive = true;
            this.currentState = this.states.TAKING_OFF;
        }
    }

    land() {
        if (this.currentState === this.states.CRUISING && this.landingBase.bucket.isEmpty) {
            this.currentState = this.states.LANDING;
            this.targetTiltAngle = 0;
            this.speed = 0;
            return;
        }
    }

    inLake(){
        if (this.position.x >= -75 && this.position.x <= -50 && this.position.z >= -20 && this.position.z <= 20) return true;
        return false;
    }

    takingOff(t, speedFactor){
                
        if (this.position.y + this.velocity.y * t < this.cruisingAltitude) {
            this.velocity.y = this.descentSpeed  * speedFactor;

            const twentyPercentAltitude = this.scene.heliPortPosition.y + 0.2 * this.heightAboveBuilding;
            if (!this.reached20Percent && this.position.y >= twentyPercentAltitude) {
                this.reached20Percent = true;
            }

            if (this.landingBase.bucketHeight < this.landingBase.maxBucketHeight && this.reached20Percent) {
                const remainingHeli = this.cruisingAltitude - this.position.y;
                const diff = this.heightAboveBuilding/5;
                if (this.position.y >= this.scene.heliPortPosition.y + diff) this.landingBase.showBucket = true;
                const stepsToTop = Math.ceil(remainingHeli / 0.5);
                const remainingBucket = this.landingBase.maxBucketHeight - this.landingBase.bucketHeight;
                const bucketIncrement = stepsToTop > 0 ? remainingBucket / stepsToTop : 0;
                this.landingBase.bucketHeight += bucketIncrement;

                if (this.landingBase.bucketHeight > this.landingBase.maxBucketHeight)
                    this.landingBase.bucketHeight = this.landingBase.maxBucketHeight;

                this.landingBase.scale = this.landingBase.bucketHeight * 0.5;
            }

        } else { // Reached cruising altitude
            this.currentState = this.states.CRUISING;
            this.velocity.y = 0;
            this.position.y = this.cruisingAltitude;
            this.landingBase.bucketHeight = this.landingBase.maxBucketHeight;
            this.landingBase.scale = this.landingBase.bucketHeight * 0.5;
            this.reached20Percent = false;
        }
    }

    landing(t, speedFactor){
        if (this.inLake() && this.landingBase.bucket.isEmpty && !this.movingToHeliport) {
            this.descendOverLake(t, speedFactor);
        } else if (this.landingBase.bucket.isEmpty){
            this.moveToHeliport(t, speedFactor);
        }else{
            this.currentState === this.states.CRUISING;
        }
    }

    

    descendOverLake(t, speedFactor) {
        console.log("Descending over the lake...");
        this.velocity.x = 0;
        this.velocity.z = 0;
        const descentSpeed = this.descentSpeed * speedFactor; 
        if (this.position.y  - this.landingBase.bucketObjectHeight > 0) {
            this.velocity.y = -descentSpeed;
        } else {
            this.currentState = this.states.WATER_LOADING;
            this.landingBase.bucket.isEmpty = false;
            this.landingBase.bucket.setWaterLevel(1); // Fill the bucket
            this.position.y = this.landingBase.bucketObjectHeight;
            this.rotorsActive = false;
            this.velocity.y = 0;
        }
    }

    moveToHeliport(t, speedFactor) {
        console.log("Moving to heliport...");
        
        const target = {... this.scene.heliPortPosition};
        this.movingToHeliport = true;
        
        const dx = target.x - this.position.x;
        const dz = target.z - this.position.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        const moveSpeed = this.maxSpeed * speedFactor; 
        const rotationSpeed = this.rotationSpeed * speedFactor; 
        const descentSpeed = this.descentSpeed * speedFactor; 
        
        this.targetOrientation = Math.atan2(dx, dz) - Math.PI/2;
        const angleDiff = Math.abs(this.targetOrientation - this.orientation);
        
        if (angleDiff > 0.1) {
            this.isRotating = true;
            
            let rotationDiff = this.targetOrientation - this.orientation;
            
            if (rotationDiff > Math.PI) {
                rotationDiff -= 2 * Math.PI;
            } else if (rotationDiff < -Math.PI) {
                rotationDiff += 2 * Math.PI;
            }
            
            const rotationStep = Math.sign(rotationDiff) * rotationSpeed * t;
            
            if (Math.abs(rotationStep) > Math.abs(rotationDiff)) {
                this.orientation = this.targetOrientation;
            } else {
                this.orientation += rotationStep;
            }
            
            this.velocity.x = 0;
            this.velocity.z = 0;
            return;
        } else {
            this.isRotating = false;
        }
        
        const heightDiff = Math.abs(this.position.y - target.y);
        const baseApproachDistance = 1.0;
        const heightFactor = Math.min(heightDiff / 10, 3.0); 
        const adaptiveApproachDistance = baseApproachDistance + heightFactor;

        if (distance > adaptiveApproachDistance) {
            const dirX = dx / distance;
            const dirZ = dz / distance;
            let speedMultiplier = 1.0;
            const slowDownDistance = adaptiveApproachDistance * 3;
            if (distance < slowDownDistance) {
                const slowDownFactor = distance / slowDownDistance;
                speedMultiplier = Math.max(0.3, slowDownFactor);
            }
            
            this.velocity.x = dirX * moveSpeed * speedMultiplier;
            this.velocity.z = dirZ * moveSpeed * speedMultiplier;
            
            
        } else {
            this.velocity.x = 0;
            this.velocity.z = 0;
            this.position.x = this.scene.heliPortPosition.x;
            this.position.z = this.scene.heliPortPosition.z;

            const diff = 5;
            if (this.position.y + this.velocity.y * t > target.y) {
                this.velocity.y = -descentSpeed;
                
                if (this.position.y < target.y) {
                    this.position.y = target.y;
                }

                if (this.landingBase.bucketHeight > 0) {
                    const heightDiff = this.position.y - target.y - diff;
                    const proportion = Math.min(1, heightDiff / 10);
                    
                    this.landingBase.bucketHeight = this.landingBase.maxBucketHeight * proportion;
                    this.landingBase.scale = this.landingBase.bucketHeight * 0.5;

                }else{
                    this.landingBase.showBucket = false;
                }

                
            } else {
                this.position.y = target.y;
                this.velocity.y = 0;
                this.currentState = this.states.LANDED;
                this.rotorsActive = false;
                this.landingBase.showBucket = false;
                this.movingToHeliport = false;
                this.landingBase.bucketHeight = 0;
                this.landingBase.scale = 0;
            }
        }
    }

    throwWater() {
    if (!this.landingBase.bucket.isEmpty && !this.isReleasingWater) {
        
        this.isReleasingWater = true;

        const bucketWorldPos = {
            x: this.position.x,
            y: this.position.y - this.landingBase.bucketHeight * 1.6,
            z: this.position.z 
        };

        this.waterSystem.setSource(
            bucketWorldPos.x, 
            bucketWorldPos.y, 
            bucketWorldPos.z,
            this.velocity.x * 0.5, 
            this.velocity.z * 0.5
        );

        const rotationStep = Math.PI / 180; 
        const interval = 10;
        const totalSteps = 180 / (rotationStep * (1000 / interval)); 

        let steps = 0;

        const rotateBucketForward = setInterval(() => {
            if (steps < totalSteps) {
                this.landingBase.bucketRotation += rotationStep;
                steps++;
                
                if (steps === Math.floor(totalSteps * 0.3) && !this.waterSystem.isActive) {
                    console.log("Starting water flow...");
                    this.waterSystem.startWaterFlow(2000); 
                }
                
            } else {
                clearInterval(rotateBucketForward);
                steps = 0;
                const rotateBucketBackward = setInterval(() => {
                    if (steps < totalSteps) {
                        this.landingBase.bucketRotation -= rotationStep;
                        steps++;
                    } else {
                        clearInterval(rotateBucketBackward);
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

    reset() {
        this.position = {... this.scene.heliPortPosition};
        this.orientation = 0;
        this.velocity = { x: 0, y : 0, z: 0 };
        this.speed = 0;
        this.currentState = this.states.LANDED;
        this.rotorsActive = false;
        this.landingBase.showBucket = false;
        this.waterSystem.clear();
        this.isReleasingWater = false;
        this.Lpressed = false; 
        this.movingToHeliport = false;
        this.tiltAngle = 0;             
        this.targetTiltAngle = 0;           
        this.isRotating = false;
        this.targetOrientation = 0;
        this.landingBase.showBucket = false;
        this.landingBase.bucketRotation = 0;
        this.landingBase.bucket.isEmpty = true,
        this.landingBase.bucket.setWaterLevel(0);
        this.reached20Percent = false;
        this.landingBase.bucketHeight = 0;
        this.landingBase.scale = 0;
    }
}