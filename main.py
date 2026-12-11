# Vltava (Bedřich Smetana) pro MakeCode micro:bit
# Vlož do záložky Python

# Hlavní téma Vltavy v e moll (tóny v Hz)
# E Fis G A H H | C C | H | A A | G | Fis Fis | E
moll = [330, 370, 392, 440, 494, 494, 523, 523, 494, 440, 440, 392, 370, 370, 330]

# Stejné téma v E dur (slavný konec u Vyšehradu)
dur = [330, 370, 415, 440, 494, 494, 554, 554, 494, 440, 440, 415, 370, 370, 330]

# Délky not v osminách (takt 6/8, proto to tak houpe)
delky = [2, 1, 2, 1, 3, 3, 3, 3, 6, 3, 3, 6, 3, 3, 6]

# Tóny pro dva prameny (Teplá a Studená Vltava)
pramen_tony = [330, 392, 494, 392, 330, 440, 523, 440]

ZAKLADNI_DOBA = 130
hraje = False
zastavit = False
posun_vln = 0

def aktualni_doba():
    # Nakláněním micro:bitu doleva/doprava měníš rychlost proudu
    naklon = input.acceleration(Dimension.X)
    doba = ZAKLADNI_DOBA - int(naklon / 15)
    if doba < 70:
        doba = 70
    if doba > 220:
        doba = 220
    return doba

def pramen(krok: number):
    basic.clear_screen()
    # Dvě kapky se slabší stopou za sebou
    led.plot_brightness(1, krok % 5, 255)
    led.plot_brightness(1, (krok + 4) % 5, 60)
    led.plot_brightness(3, (krok + 2) % 5, 255)
    led.plot_brightness(3, (krok + 1) % 5, 60)

def reka(posun: number, most: bool):
    for x in range(5):
        for y in range(3):
            led.plot_brightness(x, y, 0)
        # Vlny plynule tečou zleva doprava
        if (x + 300 - posun) % 3 == 0:
            led.plot_brightness(x, 3, 255)
        else:
            led.plot_brightness(x, 3, 40)
        if (x + 301 - posun) % 3 == 0:
            led.plot_brightness(x, 4, 255)
        else:
            led.plot_brightness(x, 4, 20)
        # Karlův most
        if most:
            led.plot_brightness(x, 0, 180)
            if x % 2 == 0:
                led.plot_brightness(x, 1, 180)
                led.plot_brightness(x, 2, 180)
                led.plot_brightness(x, 3, 120)

def zahraj(melodie: List[number], most: bool):
    global posun_vln
    for i in range(len(melodie)):
        if zastavit:
            return
        music.ring_tone(melodie[i])
        # Animace běží na každou osminu, takže řeka na dlouhých notách nezamrzne
        for k in range(delky[i]):
            if zastavit:
                music.rest(1)
                return
            reka(posun_vln, most)
            posun_vln += 1
            doba = aktualni_doba()
            # Na konci noty necháme mezeru, aby vynikly dvě stejné noty za sebou
            if k == delky[i] - 1:
                basic.pause(doba - 30)
                music.rest(30)
            else:
                basic.pause(doba)

def pereje():
    # Svatojánské proudy při zatřesení micro:bitem
    for i in range(10):
        basic.clear_screen()
        for kapka in range(6):
            led.plot_brightness(randint(0, 4), randint(0, 4), randint(100, 255))
        music.play_tone(randint(400, 900), 60)
    basic.clear_screen()

def prehraj():
    global hraje, zastavit, posun_vln
    if hraje:
        return
    hraje = True
    zastavit = False
    posun_vln = 0
    basic.show_string("V", 90)