import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MySphere } from '../figures/MySphere.js';
import { MyRotor } from './MyRotor.js';
import { MyLandingBase } from './MyLandingBase.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MyCabin } from './MyCabin.js';
import { MyWaterSystem } from './MyWaterSystem.js';

export class MyHeli extends CGFobject {
    constructor(scene, x_pos, y_pos, z_pos, orientation, x_vel, z_vel) {
        super(scene);
        
        // Base dimensions
        this.length = 10;
        this.width = this.length * 0.3;
        this.height = this.length * 0.5;

        // Position and movement properties
        this.position = { x: x_pos, y: y_pos, z: z_pos }; 
        this.orientation = orientation;
        this.velocity = { x: x_vel, z: z_vel};
        this.speed = 0;
        this.maxSpeed = 0.03;
        this.turnSpeed = 0.05;
        this.cruisingAltitude = 60;
        this.rotorsActive = false;
        this.Lpressed = false; 
        this.movingToHeliport = false;

        this.tiltAngle = 0;             
        this.targetTiltAngle = 0;     
        this.maxTiltAngle = Math.PI/12; 
        this.tiltSpeed = 0.1;         

        this.isRotating = false;
        this.targetOrientation = 0;
        this.rotationSpeed = 0.05;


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

        this.bucketEmptyMaterial = new CGFappearance(scene);
        this.bucketEmptyMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.bucketEmptyMaterial.setDiffuse(0.8, 0.8, 0.8, 1); 
        this.bucketEmptyMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.bucketEmptyMaterial.setShininess(10);

        this.bucketFullMaterial = new CGFappearance(scene);
        this.bucketFullMaterial.setAmbient(0.2, 0.2, 0.4, 1); 
        this.bucketFullMaterial.setDiffuse(0.2, 0.4, 0.8, 1);
        this.bucketFullMaterial.setSpecular(0.3, 0.3, 0.5, 1); 
        this.bucketFullMaterial.setShininess(20);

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
        this.cabin.display(this.bodyMaterial, this.windowMaterial);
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

            if (!(this.currentState !== this.states.TAKING_OFF &&
                this.currentState !== this.states.LANDING)) 
            {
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

    update(t, maxBucketHeight) {
        this.landingBase.maxBucketHeight = this.landingBase.height * maxBucketHeight;
        this.waterSystem.update(t);

        if (this.isReleasingWater && this.waterSystem.isActive) {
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

        // Update position based on velocity
        if (this.currentState !== this.states.LANDED && this.currentState !== this.states.LANDING 
            && this.currentState !== this.states.WATER_LOADING && this.currentState !== this.states.TAKING_OFF) {
            this.position.x += this.velocity.x * t;
            this.position.z += this.velocity.z * t;
        }

        // Handle states
        switch (this.currentState) {
            case this.states.TAKING_OFF:
                this.landingBase.showBucket = true;
                if (this.position.y < this.cruisingAltitude) {
                    this.position.y += 0.5;

                    if (this.landingBase.bucketHeight < this.landingBase.maxBucketHeight) {

                        const remainingHeli = this.cruisingAltitude - this.position.y;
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
                    
                }
                break;
            case this.states.LANDING:
                this.landing();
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
    }

    // Movement controls
    accelerate(v) {
        if (this.currentState === this.states.CRUISING){
            this.speed = Math.max(-this.maxSpeed * this.scene.speedFactor, Math.min(this.maxSpeed * this.scene.speedFactor, this.speed + v));
            this.updateVelocity();

            const tiltDiff = Math.PI / 12;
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
        if (this.currentState === this.states.CRUISING) {
            this.currentState = this.states.LANDING;
            this.targetTiltAngle = 0;
            this.speed = 0;
            return;
        }
    }

    landing(){
        const distanceToLake = Math.sqrt(
            Math.pow(this.position.x - this.scene.lakePosition.x, 2) +
            Math.pow(this.position.z - this.scene.lakePosition.z, 2)
        );

        if (distanceToLake <= this.scene.lakeRadius && this.landingBase.emptyBucket && !this.movingToHeliport) {
            this.descendOverLake();
        } else {
            this.moveToHeliport();
        }
    }

    descendOverLake() {
        console.log("Descending over the lake...");
        if (this.position.y > this.scene.lakePosition.y + this.landingBase.bucketHeight + this.landingBase.bucketObjectHeight) {
            this.position.y -= 0.5; 
        } else {
            this.currentState = this.states.WATER_LOADING;
            this.landingBase.emptyBucket = false;
            this.position.y = this.scene.lakePosition.y + this.landingBase.bucketHeight + this.landingBase.bucketObjectHeight + 0.1; 
            this.rotorsActive = false;
        }
    }

    moveToHeliport() {
        console.log("Moving to heliport...");
        const target = this.scene.heliPortPosition;
        this.movingToHeliport = true;

        const dx = target.x - this.position.x;
        const dz = target.z - this.position.z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        this.targetOrientation = Math.atan2(dx, dz) - Math.PI/2;
        const angleDiff = Math.abs(this.targetOrientation - this.orientation);

        if (angleDiff > 0.1) { 
            this.isRotating = true;
            
            const rotationDiff = this.targetOrientation - this.orientation;
            if (rotationDiff > Math.PI) {
                this.orientation += 2 * Math.PI;
            } else if (rotationDiff < -Math.PI) {
                this.orientation -= 2 * Math.PI;
            }

            this.orientation += Math.sign(this.targetOrientation - this.orientation) * this.rotationSpeed;
            
            return; 
        } else {
            this.isRotating = false;
        }

        if (distance > 0.5) {
            this.position.x += (dx / distance) * 0.5;
            this.position.z += (dz / distance) * 0.5;
        } else {
            if (this.position.y > this.scene.heliPortPosition.y) { // Descend
                this.position.y -= 0.5; 

                const remainingHeli = this.position.y - this.scene.heliPortPosition.y;
                const stepsToBottom = Math.ceil(remainingHeli / 0.5);
                const remainingBucket = this.landingBase.bucketHeight;
                const bucketDecrement = stepsToBottom > 0 ? remainingBucket / stepsToBottom : 0;

                if (this.landingBase.bucketHeight > 0) {
                    this.landingBase.bucketHeight -= bucketDecrement;
                    if (this.landingBase.bucketHeight < 0)
                        this.landingBase.bucketHeight = 0;
                }

                this.landingBase.scale = this.landingBase.bucketHeight * 0.5; // Movement of the ropes

            } else { // Landed
                this.position.y = this.scene.heliPortPosition.y; 
                this.currentState = this.states.LANDED;
                this.rotorsActive = false;
                this.landingBase.showBucket = false;
                this.movingToHeliport = false;
            }
        }
    }

    reset() {
        this.position = this.scene.heliPortPosition;
        this.orientation = 0;
        this.velocity = { x: 0, z: 0 };
        this.speed = 0;
        this.currentState = this.states.LANDED;
        this.rotorsActive = false;
        this.landingBase.showBucket = false;
        this.waterSystem.clear();
        this.isReleasingWater = false;
    }

    throwWater() {
    if (!this.landingBase.emptyBucket && !this.isReleasingWater) {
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
                this.landingBase.emptyBucket = true; 

                steps = 0;
                const rotateBucketBackward = setInterval(() => {
                    if (steps < totalSteps) {
                        this.landingBase.bucketRotation -= rotationStep;
                        steps++;
                    } else {
                        clearInterval(rotateBucketBackward);
                        this.landingBase.bucketRotation = 0; 
                        this.isReleasingWater = false; 
                    }
                }, interval);
            }
        }, interval);
    } else {
        console.log("Bucket is empty or already releasing water.");
    }
}
}