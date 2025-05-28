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
        // Call CGFinterface init
        super.init(application);

        // Init GUI with better styling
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
        mainFolder.add(this.scene, 'showLake').name('Show Lake');
        
        // Helicopter controls
        helicopterFolder.add(this.scene, 'speedFactor', 0.1, 5.0).name('Speed Factor');
        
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
        buildingDimensionsFolder.add(this.buildingParams, 'width', 8, 20, 1)
            .name('Building Width')
            .onChange(() => this.updateBuildingDimensions());
            
        buildingDimensionsFolder.add(this.buildingParams, 'floors', 1, 20, 1)
            .name('Number of Floors')
            .onChange(() => this.updateBuildingDimensions());
            
        buildingDimensionsFolder.add(this.buildingParams, 'windows', 1, 20, 1)
            .name('Windows per Floor')
            .onChange(() => this.updateBuildingDimensions());
        
        // Forest controls with fire animation speed
        forestFolder.add(this.scene.forest, 'fireOn').name('Forest Fire')
            .onChange(on => {
                if (this.scene.forest) {
                    this.scene.forest.startFire(on);
                }
            });
            
        forestFolder.add({
            fireIntensity: 0.5
        }, 'fireIntensity', 0.1, 1.0).name('Fire Intensity')
            .onChange(value => {
                if (this.scene.forest) {
                    this.scene.forest.fireIntensity = value;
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
        
        // Help information with styling
        helpFolder.add({title: '--- KEYBOARD CONTROLS ---'}, 'title').domElement.style.pointerEvents = 'none';
        
        const keyControls = {
            'W': 'Accelerate forward',
            'S': 'Decelerate/Reverse',
            'A': 'Turn left',
            'D': 'Turn right',
            'P': 'Take off',
            'L': 'Land',
            'R': 'Reset helicopter',
            'O': 'Throw water (when above forest fire)'
        };
        
        // Add key controls to help folder with better styling
        for (const [key, description] of Object.entries(keyControls)) {
            const controller = helpFolder.add({ [key]: description }, key);
            controller.domElement.style.pointerEvents = 'none';
            controller.domElement.previousSibling.style.pointerEvents = 'none';
            controller.domElement.previousSibling.style.fontWeight = 'bold';
            controller.domElement.style.color = '#4CAF50';
        }
        
        // Add instruction notes
        helpFolder.add({note: 'Fly over lake to refill water bucket'}, 'note').domElement.style.pointerEvents = 'none';
        helpFolder.add({note: 'Use O key over forest fire to extinguish'}, 'note').domElement.style.pointerEvents = 'none';
        
        // Open the most important folders by default
        mainFolder.open();
        buildingFolder.open();
        helpFolder.open();

        return true;
    }
    
    updateBuildingDimensions() {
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
                this.buildingParams.windows, // Note que você estava usando 'windows' aqui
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