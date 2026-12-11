# Vltava (Bedřich Smetana) pro MakeCode micro:bit
# Vlož do záložky Python

moll = [330, 370, 392, 440, 494, 494, 523, 523, 494, 440, 440, 392, 370, 370, 330]
dur = [330, 370, 415, 440, 494, 494, 554, 554, 494, 440, 440, 415, 370, 370, 330]
delky = [2, 1, 2, 1, 3, 3, 3, 3, 6, 3, 3, 6, 3, 3, 6]
pramen_tony = [330, 392, 494, 392, 330, 440, 523, 440]

ZAKLADNI_DOBA = 130
hraje = False
zastavit = False
posun_vln = 0
# 0 = vypnuto, 1 = řeka, 2 = řeka s Karlovým mostem
rezim_reky = 0

def aktualni_doba():
    naklon = input.acceleration(Dimension.X)
    doba = ZAKLADNI_DOBA - (naklon // 15)
    if doba < 70:
        doba = 70
    if doba > 220:
        doba = 220
    return doba

def pramen(krok: number):
    basic.clear_screen()
    led.plot_brightness(1, krok % 5, 255)
    led.plot_brightness(1, (krok + 4) % 5, 60)
    led.plot_brightness(3, (krok + 2) % 5, 255)
    led.plot_brightness(3, (krok + 1) % 5, 60)

def reka(posun: number, most: bool):
    for x in range(5):
        for y in range(3):
            led.plot_brightness(x, y, 0)
        if (x + 300 - posun) % 3 == 0:
            led.plot_brightness(x, 3, 255)
        else:
            led.plot_brightness(x, 3, 40)
        if (x + 301 - posun) % 3 == 0:
            led.plot_brightness(x, 4, 255)
        else:
            led.plot_brightness(x, 4, 20)
        if most:
            led.plot_brightness(x, 0, 180)
            if x % 2 == 0:
                led.plot_brightness(x, 1, 180)
                led.plot_brightness(x, 2, 180)
                led.plot_brightness(x, 3, 120)

# Animace řeky běží na pozadí nezávisle na délce not
def on_forever():
    global posun_vln
    if rezim_reky == 1:
        reka(posun_vln, False)
        posun_vln += 1
        basic.pause(aktualni_doba())
    elif rezim_reky == 2:
        reka(posun_vln, True)
        posun_vln += 1
        basic.pause(aktualni_doba())
    else:
        basic.pause(50)
basic.forever(on_forever)

def zahraj(melodie: List[number], most: bool):
    global rezim_reky
    if most:
        rezim_reky = 2
    else:
        rezim_reky = 1
    for i in range(len(melodie)):
        if zastavit:
            break
        doba = aktualni_doba()
        music.play_tone(melodie[i], delky[i] * doba - 30)
        basic.pause(30)
    rezim_reky = 0

def pereje():
    for i in range(10):
        basic.clear_screen()
        for kapka in range(6):
            led.plot_brightness(randint(0, 4), randint(0, 4), randint(100, 255))
        music.play_tone(randint(400, 900), 60)
    basic.clear_screen()

def prehraj():
    global hraje, zastavit, posun_vln, rezim_reky
    if hraje:
        return
    hraje = True
    zastavit = False
    posun_vln = 0
    rezim_reky = 0
    basic.show_string("V", 90)
    for k in range(16):
        if zastavit:
            break
        pramen(k)
        music.play_tone(pramen_tony[k % len(pramen_tony)], 90)
        basic.pause(20)
    if not zastavit:
        zahraj(moll, False)
    if not zastavit:
        zahraj(moll, False)
    if not zastavit:
        zahraj(dur, True)
    rezim_reky = 0
    basic.pause(50)
    if not zastavit:
        basic.show_string("P", 90)
        basic.show_icon(IconNames.HEART)
        basic.pause(1500)
    basic.clear_screen()
    hraje = False

def on_button_pressed_a():
    prehraj()
input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global zastavit
    if hraje:
        zastavit = True
input.on_button_pressed(Button.B, on_button_pressed_b)

def on_gesture_shake():
    if not hraje:
        pereje()
input.on_gesture(Gesture.SHAKE, on_gesture_shake)

prehraj()