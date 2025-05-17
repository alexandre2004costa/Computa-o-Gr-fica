import { CGFinterface, dat } from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);

        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();

        var obj = this;
        

        this.initKeys();
        this.gui.add(this.scene, 'showFireStation').name('Fire Station');
        
        this.gui.add(this.scene, 'showAxis').name('Axis');
        this.gui.add(this.scene, 'showLake').name('Lake');
        this.gui.add(this.scene, 'showHeli').name('Heli');
        this.gui.add(this.scene, 'showForest').name('Forest');

        this.gui.add(this.scene, 'buildingStyle', ['Copper', 'Salmon Pink', 'Bricks']).name('Building Style').onChange(this.scene.updateBuildingStyle.bind(this.scene));
        this.gui.add(this.scene, 'speedFactor', 0.1, 3).name('Speed Factor');
        this.gui.add(this.scene, 'maxBucketHeight', 1, 10).name('Max Bucket Height');
        return true;
    }

    initKeys() {
        // create reference from the scene to the GUI
        this.scene.gui = this;

        // disable the processKeyboard function
        this.processKeyboard = function () { };

        // create a named array to store which keys are being pressed
        this.activeKeys = {};
    }
    processKeyDown(event) {
        // called when a key is pressed down
        // mark it as active in the array
        this.activeKeys[event.code] = true;
    };

    processKeyUp(event) {
        // called when a key is released, mark it as inactive in the array
        this.activeKeys[event.code] = false;
    };

    isKeyPressed(keyCode) {
        // returns true if a key is marked as pressed, false otherwise
        return this.activeKeys[keyCode] || false;
    }

}