import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MySphere } from '../figures/MySphere.js';
import { MyRotor } from './MyRotor.js';
import { MyLandingBase } from './MyLandingBase.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MyCabin } from './MyCabin.js';

export class MyHeli extends CGFobject {
    constructor(scene) {
        super(scene);
        
        // Base dimensions
        this.length = 10;
        this.width = this.length * 0.3;
        this.height = this.length * 0.5;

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

        this.landingBase = new MyLandingBase(scene, this.width * 0.7);
        
        this.bucket = new MyCone(scene, 16, 
            this.width * 0.3, 
            this.width * 0.2, 
            true, true);

        this.rotorConnector = new MyCone(scene, 16,
            this.ROTOR.connector.radius,
            this.ROTOR.connector.radius,
            true, true);

        this.topCylinder = new MyCone(scene, 16,
            this.ROTOR.topCylinder.radius,
            this.ROTOR.topCylinder.radius,
            true, true);

        this.topConnectBack = new MyCone(scene, 16,
            this.TAIL.connector.bottom,
            this.TAIL.connector.top,
            true, true);

        // Initialize materials
        this.initMaterials(scene);

        this.backWingsAngle = 0;
    }

    initMaterials(scene) {
        this.bodyMaterial = new CGFappearance(scene);
        this.bodyMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.bodyMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.bodyMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.bodyMaterial.setShininess(10);
        this.bodyMaterial.loadTexture('images/sign.png');

        this.glassMaterial = new CGFappearance(scene);
        this.glassMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.glassMaterial.setDiffuse(0.4, 0.4, 0.4, 0.7);
        this.glassMaterial.setSpecular(0.9, 0.9, 0.9, 1);
        this.glassMaterial.setShininess(100);

        this.rotorMaterial = new CGFappearance(scene);
        this.rotorMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.rotorMaterial.setDiffuse(0.2, 0.2, 0.2, 1);
        this.rotorMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.rotorMaterial.setShininess(30);
    }

    display() {
        // Main body
        this.scene.pushMatrix();
        //this.bodyMaterial.apply();
        this.scene.scale(this.MAIN_BODY.scale.x, this.MAIN_BODY.scale.y, this.MAIN_BODY.scale.z); 
        this.texture?.bind();
        this.mainBody.display();
        this.scene.popMatrix();

        // TopConnBack
        this.scene.pushMatrix();
        this.scene.translate(0, this.width/1.6, 0);
        this.scene.rotate(Math.PI/2 + Math.PI/15, 0, 0, 1);
        this.scene.scale(6, 6, 10);
        this.texture?.bind();
        this.topConnectBack.display();
        this.scene.popMatrix();


        // Cabin
        this.scene.pushMatrix();
        this.scene.translate(
            this.CABIN_OFFSET.x,
            this.CABIN_OFFSET.y,
            this.CABIN_OFFSET.z
        );
        this.cabin.display();
        this.scene.popMatrix();

        // Tail 
        this.scene.pushMatrix();
        {
            this.bodyMaterial.apply();
            this.scene.translate(-this.width, this.TAIL.height, 0);
            this.scene.rotate(Math.PI/2, 0, 0, 1);
            this.scene.scale(this.TAIL.scale, this.TAIL.scale, this.TAIL.scale);
            this.texture?.bind();
            this.tail.display();

            // Back rotor
            this.scene.pushMatrix();
            {
                this.scene.rotate(-Math.PI/2, 1, 0, 0);
                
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
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(0, this.height * 0.6, 0);
        this.scene.scale(1, this.ROTOR.connector.height, 1);
        this.texture?.bind();
        this.rotorConnector.display();
        this.scene.popMatrix();

        // Top rotor
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6 + this.ROTOR.connector.height, 0);
        this.texture?.bind();
        this.helice.display();
        this.scene.popMatrix();

        // Top Cone/cylinder
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.35 + this.ROTOR.connector.height, 0);
        this.scene.scale(1.5, this.ROTOR.connector.height * 0.3, 1.5);
        this.texture?.bind();
        this.topCylinder.display();
        this.scene.popMatrix();

        // water
        this.scene.pushMatrix();
        this.scene.translate(0, -this.height * 2, 0);
        this.scene.rotate(Math.PI, 1, 0, 0);
        this.bucket.display();
        this.scene.popMatrix();

        // landing base
        this.scene.pushMatrix();
        this.scene.translate(0, -this.height * 0.7, 0);
        this.landingBase.display();
        this.scene.popMatrix();
    }

    update(t) {
        this.helice.update();
        this.backWingsAngle += 0.4;
    }
}