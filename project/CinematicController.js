import { CGFcamera } from '../lib/CGF.js';

/**
 * CinematicController 
 */
export class CinematicController {
    constructor(scene) {
        this.scene = scene;
        this.isPlaying = false;
        this.currentShot = 0;
        this.shotTime = 0;
        this.originalCamera = {
            position: null,
            target: null
        };
        
        this.createShotInfoElement();
        
        this.sequence = [
            // Shot 1: Opening panoramic view of the scene
            {
                name: "PANORAMIC VIEW",
                description: "Aerial view of the firefighting operation zone",
                duration: 5000, // 5 seconds
                position: [0, 40, 0],
                target: [0, 0, 0],
                transition: this.easeInOut,
                onEnter: () => {
                    // Make sure all elements are visible
                    this.scene.showForest = true;
                    this.scene.showFireStation = true;
                    this.scene.showHeli = true;
                    
                    // Reset helicopter to default state if needed
                    if (this.scene.heli.currentState !== 'idle') {
                        this.scene.heli.reset();
                    }
                }
            },
            
            // Shot 2: Fire station close-up
            {
                name: "FIRE STATION",
                description: "Emergency response headquarters",
                duration: 5000,
                position: [-25, 15, -10],
                target: [-10, 6, -10],
                transition: this.easeInOut
            },
            
            // Shot 3: Close-up of the helicopter on helipad
            {
                name: "HELICOPTER",
                description: "Firefighting aircraft ready for deployment",
                duration: 5000,
                position: [-20, 22, 0],
                getTarget: () => [
                    this.scene.heliPortPosition?.x || 0, 
                    (this.scene.heliPortPosition?.y || 0) + 2, 
                    this.scene.heliPortPosition?.z || 0
                ],
                transition: this.easeInOut,
                onEnter: () => {
                    this.scene.heli.rotorsActive = true;
                }
            },
            
            // Shot 4: Dramatic helicopter takeoff
            {
                name: "TAKEOFF SEQUENCE",
                description: "Emergency dispatch initiated",
                duration: 8000,
                position: [-20, 18, 5],
                getTarget: () => [
                    this.scene.heliPortPosition?.x || 0, 
                    (this.scene.heliPortPosition?.y || 0) + 5, 
                    this.scene.heliPortPosition?.z || 0
                ],
                transition: this.easeInOut,
                onEnter: () => {
                    // Start the takeoff animation
                    setTimeout(() => {
                        this.scene.heli.takeOff();
                    }, 1000);
                }
            },
            
            // Shot 5: Forest fire close-up
            {
                name: "FOREST FIRE",
                description: "Wildfire threatening the area",
                duration: 6000,
                position: [40, 10, 10],
                target: [30, 2, -5],
                transition: this.easeInOut
            },
            
            // Shot 6: Helicopter approaching fire
            {
                name: "AERIAL APPROACH",
                description: "Firefighting aircraft on mission",
                duration: 7000,
                position: [15, 30, -20],
                target: [30, 5, -5],
                transition: this.easeInOut,
                onEnter: () => {
                    // Position helicopter for approach
                    this.scene.heli.position = {
                        x: 20,
                        y: 25,
                        z: -15
                    };
                    this.scene.heli.orientation = Math.PI / 4;
                    this.scene.heli.currentState = 'flying';
                }
            },
            
            // Shot 7: Water drop sequence
            {
                name: "WATER DROP",
                description: "Precision firefighting in action",
                duration: 8000,
                position: [25, 15, 10],
                target: [30, 3, -5],
                transition: this.easeInOut,
                onEnter: () => {
                    // Position helicopter for water drop
                    this.scene.heli.position = {
                        x: 30,
                        y: 10,
                        z: 0
                    };
                    this.scene.heli.orientation = Math.PI / 4;
                    
                    // Fill the helicopter's bucket with water
                    this.scene.heli.landingBase.bucket.isEmpty = false;
                    this.scene.heli.landingBase.bucket.waterLevel = 1.0;
                    
                    // Drop water after 3 seconds
                    setTimeout(() => {
                        this.scene.heli.throwWater();
                    }, 3000);
                }
            },
            
            // Shot 8: Lake close-up
            {
                name: "WATER SOURCE",
                description: "Critical resource for firefighting operations",
                duration: 5000,
                position: [-60, 10, 5], 
                target: [-65, 0, 0],  
                transition: this.easeInOut
            },
            
            // Shot 9: Helicopter refilling water
            {
                name: "WATER COLLECTION",
                description: "Refilling for continued operations",
                duration: 6000,
                position: [-55, 15, 10],
                target: [-65, 0, 0],   
                transition: this.easeInOut,
                onEnter: () => {
                    this.scene.heli.position = {
                        x: -60,
                        y: 5,
                        z: 0
                    };
                    this.scene.heli.orientation = -Math.PI / 2;
                    
                    setTimeout(() => {
                        this.scene.heli.landingBase.bucket.isEmpty = false;
                        this.scene.heli.landingBase.bucket.setWaterLevel(1.0);
                    }, 2000);
                }
            },
            
            // Shot 10: Final panoramic view showing extinguished fire
            {
                name: "MISSION COMPLETE",
                description: "Successful firefighting operation",
                duration: 6000,
                position: [0, 50, 50],
                target: [10, 0, 0],
                transition: this.easeInOut,
                onEnter: () => {
                    // No fire
                    this.scene.forest.fireOn = false;
                    this.scene.forest.updateFirePercentage(0);
                }
            }
        ];
    }
    
    /**
     * Creates an HTML element for displaying shot information
     */
    createShotInfoElement() {
        if (document.getElementById('shot-info')) {
            document.getElementById('shot-info').remove();
        }
        
        this.shotInfoElement = document.createElement('div');
        this.shotInfoElement.id = 'shot-info';
        this.shotInfoElement.style.position = 'absolute';
        this.shotInfoElement.style.bottom = '30px';
        this.shotInfoElement.style.left = '50%';
        this.shotInfoElement.style.transform = 'translateX(-50%)';
        this.shotInfoElement.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        this.shotInfoElement.style.color = 'white';
        this.shotInfoElement.style.padding = '10px 20px';
        this.shotInfoElement.style.fontFamily = 'Arial, sans-serif';
        this.shotInfoElement.style.borderRadius = '5px';
        this.shotInfoElement.style.zIndex = '1000';
        this.shotInfoElement.style.textAlign = 'center';
        this.shotInfoElement.style.display = 'none';
        
        // Title element
        this.shotTitle = document.createElement('div');
        this.shotTitle.style.fontSize = '20px';
        this.shotTitle.style.fontWeight = 'bold';
        this.shotTitle.style.marginBottom = '5px';
        this.shotInfoElement.appendChild(this.shotTitle);
        
        // Description element
        this.shotDescription = document.createElement('div');
        this.shotDescription.style.fontSize = '14px';
        this.shotInfoElement.appendChild(this.shotDescription);
        
        // Add to document
        document.body.appendChild(this.shotInfoElement);
    }
    

    start() {
        if (this.isPlaying) return;
        
        // Save original camera settings to restore later
        this.originalCamera = {
            position: [...this.scene.camera.position],
            target: [...this.scene.camera.target]
        };
        
        this.isPlaying = true;
        this.currentShot = 0;
        this.shotTime = 0;
        this.shotInfoElement.style.display = 'block';
        
        // Start with the first shot
        const shot = this.sequence[this.currentShot];
        this.updateShotInfo(shot);
        
        // Call any onEnter function for the first shot
        if (shot.onEnter) shot.onEnter();
        
        alert('Starting cinematic sequence. To record, start your screen capture now!');
    }
    
    /**
     * Stop the cinematic sequence and restore original camera
     */
    stop() {
        if (!this.isPlaying) return;
        
        this.isPlaying = false;
        this.shotInfoElement.style.display = 'none';
        
        // Restore original camera position - MODIFIED to not use vec3.fromValues
        if (this.originalCamera.position && this.originalCamera.target) {
            // Direct assignment to camera position and target arrays
            this.scene.camera.position[0] = this.originalCamera.position[0];
            this.scene.camera.position[1] = this.originalCamera.position[1];
            this.scene.camera.position[2] = this.originalCamera.position[2];
            
            this.scene.camera.target[0] = this.originalCamera.target[0];
            this.scene.camera.target[1] = this.originalCamera.target[1];
            this.scene.camera.target[2] = this.originalCamera.target[2];
        }
    }
    
    /**
     * Update shot information display
     */
    updateShotInfo(shot) {
        if (!shot) return;
        
        this.shotTitle.textContent = shot.name;
        this.shotDescription.textContent = shot.description;
    }
    

    update(deltaTime) {
        if (!this.isPlaying || this.currentShot >= this.sequence.length) return;
        
        const shot = this.sequence[this.currentShot];
        this.shotTime += deltaTime;
        
        const progress = Math.min(this.shotTime / shot.duration, 1);
        
        const easedProgress = shot.transition ? shot.transition(progress) : progress;
        
        let prevPosition, prevTarget;
        
        if (this.currentShot === 0) {
            prevPosition = this.originalCamera.position;
            prevTarget = this.originalCamera.target;
        } else {
            const prevShot = this.sequence[this.currentShot - 1];
            prevPosition = prevShot.position;
            prevTarget = prevShot.getTarget ? prevShot.getTarget() : prevShot.target;
        }
        
        // Get current shot target
        const currentTarget = shot.getTarget ? shot.getTarget() : shot.target;
        
        // Interpolate between previous and current shot
        const newPosition = [
            prevPosition[0] + (shot.position[0] - prevPosition[0]) * easedProgress,
            prevPosition[1] + (shot.position[1] - prevPosition[1]) * easedProgress,
            prevPosition[2] + (shot.position[2] - prevPosition[2]) * easedProgress
        ];
        
        const newTarget = [
            prevTarget[0] + (currentTarget[0] - prevTarget[0]) * easedProgress,
            prevTarget[1] + (currentTarget[1] - prevTarget[1]) * easedProgress,
            prevTarget[2] + (currentTarget[2] - prevTarget[2]) * easedProgress
        ];
        
        // Update camera position and target
        this.scene.camera.position[0] = newPosition[0];
        this.scene.camera.position[1] = newPosition[1];
        this.scene.camera.position[2] = newPosition[2];
        
        this.scene.camera.target[0] = newTarget[0];
        this.scene.camera.target[1] = newTarget[1];
        this.scene.camera.target[2] = newTarget[2];
        
        // Move to next shot if current one is finished
        if (this.shotTime >= shot.duration) {
            this.currentShot++;
            this.shotTime = 0;
            
            // If we have more shots, set up the next one
            if (this.currentShot < this.sequence.length) {
                const nextShot = this.sequence[this.currentShot];
                this.updateShotInfo(nextShot);
                
                if (nextShot.onEnter) nextShot.onEnter();
            } else {
                setTimeout(() => {
                    this.stop();
                    alert('Cinematic sequence complete!');
                }, 1000);
            }
        }
    }
    
    // Smooth transitions
    easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }
    
    easeIn(t) {
        return t * t;
    }
    
    easeOut(t) {
        return t * (2 - t);
    }
}