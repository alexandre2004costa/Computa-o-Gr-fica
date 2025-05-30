import { CGFinterface, dat } from '../lib/CGF.js';
import { MyBuilding } from './objects/MyBuilding.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        super.init(application);

        this.gui = new dat.GUI({
            width: 320,
            autoPlace: true,
            closed: false
        });
        
        this.initKeys();
        
        // Create better organized folders
        const mainFolder = this.gui.addFolder('Main Controls');
        const environmentFolder = this.gui.addFolder('Environment');
        const forestFolder = environmentFolder.addFolder('Forest Controls');
        const buildingFolder = this.gui.addFolder('Fire Station');
        const buildingDimensionsFolder = buildingFolder.addFolder('Building Dimensions');
        const helicopterFolder = this.gui.addFolder('Helicopter Controls');
        const helpFolder = this.gui.addFolder('Help');
        
        // Main visibility controls
        mainFolder.add(this.scene, 'showAxis').name('Show Axis');
        mainFolder.add(this.scene, 'showFireStation').name('Show Fire Station');
        mainFolder.add(this.scene, 'showForest').name('Show Forest');
        mainFolder.add(this.scene, 'showHeli').name('Show Helicopter');
        
        // Helicopter controls
        helicopterFolder.add(this.scene, 'speedFactor', 0.1, 5.0).name('Speed Factor');
        helicopterFolder.add(this.scene, 'maxSpeed', 0.001, 0.05).name('Criusing Speed');
        helicopterFolder.add(this.scene, 'rotationSpeed', 0.0001, 0.01).name('Rotation Speed');
        helicopterFolder.add(this.scene, 'descentSpeed', 0.0003, 0.01).name('Desc/Asc Speed');
        helicopterFolder.add(this.scene, 'turnSpeed', 0.005, 0.1).name('Turn Speed');

        helicopterFolder.add(this.scene, 'maxBucketHeight', 3.0, 7.0).name('Bucket Height');
        helicopterFolder.add(this.scene, 'numBucketConnectors', 2.0, 16.0).step(2).name('Num bucket conn.');
        helicopterFolder.add(this.scene, 'numHeliBlades', 3.0, 10.0).step(1).name('Num heli blades');
        helicopterFolder.add(this.scene, 'heightAboveBuilding', 5.0, 30.0).name('Height above build.');

        // Building controls with better organization
        buildingFolder.add(this.scene, 'buildingStyle', ['Copper', 'Salmon Pink', 'Bricks'])
            .name('Building Style')
            .onChange(this.scene.updateBuildingStyle.bind(this.scene));
            
        // Initialize building parameters object to store the current values
        this.buildingParams = {
            width: 12,
            floors: 3,
            windows: 2
        };
        
        // Add comprehensive building dimension controls
        buildingDimensionsFolder.add(this.buildingParams, 'width', 8, 15, 1)
            .name('Building Width')
            .onChange(() => this.updateBuildingDimensions());
            
        buildingDimensionsFolder.add(this.buildingParams, 'floors', 1, 8, 1)
            .name('Number of Floors')
            .onChange(() => this.updateBuildingDimensions());
            
        buildingDimensionsFolder.add(this.buildingParams, 'windows', 1, 6, 1)
            .name('Windows per Floor')
            .onChange(() => this.updateBuildingDimensions());
        
        // Forest controls with fire percentage 
        forestFolder.add(this.scene.forest, 'firePercentage', 0.0, 1.0, 0.05)
            .name('Fire Percentage')
            .onChange(percentage => {
                if (this.scene.forest) {
                    this.scene.forest.updateFirePercentage(percentage);
                }
            });
        
        // Add helicopter status monitor
        const statusFolder = helicopterFolder.addFolder('Status');
        this.heliStatus = statusFolder.add({ status: 'idle' }, 'status').name('Current State');
        this.heliStatus.domElement.style.pointerEvents = 'none';
        
        // Add function to update helicopter status in scene
        this.scene.updateHeliStatus = () => {
            if (this.heliStatus && this.scene.heli) {
                this.heliStatus.object.status = this.scene.heli.currentState || 'idle';
            }
        };
        
        // Help information 
        helpFolder.add({title: '📋 KEYBOARD CONTROLS 📋'}, 'title')
            .domElement.style.cssText = 'pointer-events: none; font-size: 14px; font-weight: bold; text-align: center; color: #2196F3; border-bottom: 1px solid #ccc; margin-bottom: 10px; padding-bottom: 5px;';
        
        const keyControls = {
            'W': 'Accelerate forward',
            'S': 'Decelerate/Reverse',
            'A': 'Turn left',
            'D': 'Turn right',
            'P': 'Take off',
            'L': 'Land',
            'O': 'Throw water',
            'R': 'Reset helicopter'
        };
        
        for (const [key, description] of Object.entries(keyControls)) {
            const keyObj = {};
            const keyName = `${key}`;
            keyObj[keyName] = description;
            
            const controller = helpFolder.add(keyObj, keyName);
            
            controller.domElement.firstChild.style.cssText = 
                'background-color: #f0f0f0; border: 1px solid #ddd; padding: 2px 6px; border-radius: 3px; font-family: monospace; font-weight: bold; min-width: 15px; display: inline-block; text-align: center; margin-right: 10px;';
            
            controller.domElement.style.cssText = 'pointer-events: none; padding: 4px 0;';
        }
        
        const cinematicFolder = this.gui.addFolder('🎬 Cinematic Mode');
        
        // Start cinematic button
        cinematicFolder.add({
            start: () => {
                this.scene.cinematicController.start();
            }
        }, 'start').name('▶️ Play Cinematic');
        
        // Stop cinematic button
        cinematicFolder.add({
            stop: () => {
                this.scene.cinematicController.stop();
            }
        }, 'stop').name('⏹️ Stop Cinematic');
        
        // Help text
        cinematicFolder.add({
            info: 'Press C to toggle cinematic mode'
        }, 'info').name('ℹ️ Shortcut');
        
        
        mainFolder.open();
        buildingFolder.open();
        helpFolder.open();

        return true;
    }
    
    updateBuildingDimensions() {
        this.scene.numFloors = this.buildingParams.floors;
        this.scene.heliPortPosition = {
            x: this.scene.fireStationPosition.x,
            y: 2 * (1.7 + this.buildingParams.floors - 1) + 3.8,
            z: this.scene.fireStationPosition.z
        };
        this.scene.heli.reset();
        if (this.scene.buildingStyle === 'Bricks') {
            this.scene.fireStation = new MyBuilding(
                this.scene,
                this.buildingParams.width,
                this.buildingParams.floors,
                this.buildingParams.windows, 
                this.scene.windowTexture,
                [1, 1, 1], 
                this.scene.signTexture,
                this.scene.doorTexture,
                this.scene.heliportTexture,
                this.scene.heliportUPTexture,     
                this.scene.heliportDownTexture,   
                this.scene.buildingTexture
            );
        } else {
            this.scene.fireStation = new MyBuilding(
                this.scene,
                this.buildingParams.width,
                this.buildingParams.floors,
                this.buildingParams.windows,
                this.scene.windowTexture,
                this.scene.buildingColors[this.scene.buildingStyle], 
                this.scene.signTexture,
                this.scene.doorTexture,
                this.scene.heliportTexture,
                this.scene.heliportUPTexture,     
                this.scene.heliportDownTexture,   
                null 
            );
        }
    }

    initKeys() {
        // Create reference from the scene to the GUI
        this.scene.gui = this;

        // Disable the processKeyboard function
        this.processKeyboard = function () { };

        // Create a named array to store which keys are being pressed
        this.activeKeys = {};
    }

    processKeyDown(event) {
        // Called when a key is pressed down
        // Mark it as active in the array
        this.activeKeys[event.code] = true;
    }

    processKeyUp(event) {
        // Called when a key is released, mark it as inactive in the array
        this.activeKeys[event.code] = false;
    }

    isKeyPressed(keyCode) {
        // Returns true if a key is marked as pressed, false otherwise
        return this.activeKeys[keyCode] || false;
    }

}