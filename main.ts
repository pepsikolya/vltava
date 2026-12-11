//  Vltava (Bedřich Smetana) pro MakeCode micro:bit
//  Vlož do záložky Python
//  Hlavní téma Vltavy v e moll (tóny v Hz)
//  E Fis G A H H | C C | H | A A | G | Fis Fis | E
let moll = [330, 370, 392, 440, 494, 494, 523, 523, 494, 440, 440, 392, 370, 370, 330]
//  Stejné téma v E dur (slavný konec u Vyšehradu)
let dur = [330, 370, 415, 440, 494, 494, 554, 554, 494, 440, 440, 415, 370, 370, 330]
//  Délky not v osminách (takt 6/8, proto to tak houpe)
let delky = [2, 1, 2, 1, 3, 3, 3, 3, 6, 3, 3, 6, 3, 3, 6]
//  Tóny pro dva prameny (Teplá a Studená Vltava)
let pramen_tony = [330, 392, 494, 392, 330, 440, 523, 440]
let ZAKLADNI_DOBA = 130
let hraje = false
let zastavit = false
let posun_vln = 0
function aktualni_doba(): number {
    //  Nakláněním micro:bitu doleva/doprava měníš rychlost proudu
    let naklon = input.acceleration(Dimension.X)
    let doba = ZAKLADNI_DOBA - Math.trunc(naklon / 15)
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
    //  Dvě kapky se slabší stopou za sebou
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
        //  Vlny plynule tečou zleva doprava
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
        
        //  Karlův most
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

function zahraj(melodie: number[], most: boolean) {
    let doba: number;
    
    for (let i = 0; i < melodie.length; i++) {
        if (zastavit) {
            return
        }
        
        music.ringTone(melodie[i])
        //  Animace běží na každou osminu, takže řeka na dlouhých notách nezamrzne
        for (let k = 0; k < delky[i]; k++) {
            if (zastavit) {
                music.rest(1)
                return
            }
            
            reka(posun_vln, most)
            posun_vln += 1
            doba = aktualni_doba()
            //  Na konci noty necháme mezeru, aby vynikly dvě stejné noty za sebou
            if (k == delky[i] - 1) {
                basic.pause(doba - 30)
                music.rest(30)
            } else {
                basic.pause(doba)
            }
            
        }
    }
}

function pereje() {
    //  Svatojánské proudy při zatřesení micro:bitem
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
    basic.showString("V", 90)
}

