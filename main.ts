//  Vltava (Bedřich Smetana) pro MakeCode micro:bit
//  Vlož do záložky Python
let moll = [330, 370, 392, 440, 494, 494, 523, 523, 494, 440, 440, 392, 370, 370, 330]
let dur = [330, 370, 415, 440, 494, 494, 554, 554, 494, 440, 440, 415, 370, 370, 330]
let delky = [2, 1, 2, 1, 3, 3, 3, 3, 6, 3, 3, 6, 3, 3, 6]
let pramen_tony = [330, 392, 494, 392, 330, 440, 523, 440]
let ZAKLADNI_DOBA = 130
let hraje = false
let zastavit = false
let posun_vln = 0
//  0 = vypnuto, 1 = řeka, 2 = řeka s Karlovým mostem
let rezim_reky = 0
function aktualni_doba(): number {
    let naklon = input.acceleration(Dimension.X)
    let doba = ZAKLADNI_DOBA - Math.idiv(naklon, 15)
    if (doba < 70) {
        doba = 70
    }
    
    if (doba > 220) {
        doba = 220
    }
    
    return doba
}

function pramen(krok: number) {
    basic.clearScreen()
    led.plotBrightness(1, krok % 5, 255)
    led.plotBrightness(1, (krok + 4) % 5, 60)
    led.plotBrightness(3, (krok + 2) % 5, 255)
    led.plotBrightness(3, (krok + 1) % 5, 60)
}

function reka(posun: number, most: boolean) {
    for (let x = 0; x < 5; x++) {
        for (let y = 0; y < 3; y++) {
            led.plotBrightness(x, y, 0)
        }
        if ((x + 300 - posun) % 3 == 0) {
            led.plotBrightness(x, 3, 255)
        } else {
            led.plotBrightness(x, 3, 40)
        }
        
        if ((x + 301 - posun) % 3 == 0) {
            led.plotBrightness(x, 4, 255)
        } else {
            led.plotBrightness(x, 4, 20)
        }
        
        if (most) {
            led.plotBrightness(x, 0, 180)
            if (x % 2 == 0) {
                led.plotBrightness(x, 1, 180)
                led.plotBrightness(x, 2, 180)
                led.plotBrightness(x, 3, 120)
            }
            
        }
        
    }
}

//  Animace řeky běží na pozadí nezávisle na délce not
basic.forever(function on_forever() {
    
    if (rezim_reky == 1) {
        reka(posun_vln, false)
        posun_vln += 1
        basic.pause(aktualni_doba())
    } else if (rezim_reky == 2) {
        reka(posun_vln, true)
        posun_vln += 1
        basic.pause(aktualni_doba())
    } else {
        basic.pause(50)
    }
    
})
function zahraj(melodie: number[], most: boolean) {
    let doba: number;
    
    if (most) {
        rezim_reky = 2
    } else {
        rezim_reky = 1
    }
    
    for (let i = 0; i < melodie.length; i++) {
        if (zastavit) {
            break
        }
        
        doba = aktualni_doba()
        music.playTone(melodie[i], delky[i] * doba - 30)
        basic.pause(30)
    }
    rezim_reky = 0
}

function pereje() {
    for (let i = 0; i < 10; i++) {
        basic.clearScreen()
        for (let kapka = 0; kapka < 6; kapka++) {
            led.plotBrightness(randint(0, 4), randint(0, 4), randint(100, 255))
        }
        music.playTone(randint(400, 900), 60)
    }
    basic.clearScreen()
}

function prehraj() {
    
    if (hraje) {
        return
    }
    
    hraje = true
    zastavit = false
    posun_vln = 0
    rezim_reky = 0
    basic.showString("V", 90)
    for (let k = 0; k < 16; k++) {
        if (zastavit) {
            break
        }
        
        pramen(k)
        music.playTone(pramen_tony[k % pramen_tony.length], 90)
        basic.pause(20)
    }
    if (!zastavit) {
        zahraj(moll, false)
    }
    
    if (!zastavit) {
        zahraj(moll, false)
    }
    
    if (!zastavit) {
        zahraj(dur, true)
    }
    
    rezim_reky = 0
    basic.pause(50)
    if (!zastavit) {
        basic.showString("P", 90)
        basic.showIcon(IconNames.Heart)
        basic.pause(1500)
    }
    
    basic.clearScreen()
    hraje = false
}

input.onButtonPressed(Button.A, function on_button_pressed_a() {
    prehraj()
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    
    if (hraje) {
        zastavit = true
    }
    
})
input.onGesture(Gesture.Shake, function on_gesture_shake() {
    if (!hraje) {
        pereje()
    }
    
})
prehraj()
