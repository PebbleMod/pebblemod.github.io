import React from 'react';
import {defineMessages, FormattedMessage, intlShape, injectIntl} from 'react-intl';
import classNames from 'classnames';
import styles from './loader.css';
import PropTypes from 'prop-types';
import bindAll from 'lodash.bindall';

import topBlock from './top-block.svg';
import middleBlock from './middle-block.svg';
import bottomBlock from './bottom-block.svg';

import * as progressMonitor from './tw-progress-monitor';
import isScratchDesktop from '../../lib/isScratchDesktop';

// tw:
// we make some rather large changes here:
//  - remove random message, replaced with message dependent on what is actually being loaded
//  - add a progress bar
//  - bring in intl so that we can translate everything
// The way of doing this is extremely unusual and weird compared to how things are typically done for performance.
// This is because react updates are too performance crippling to handle the progress bar rapidly updating.

const mainMessages = {
    'gui.loader.headline': (
        <FormattedMessage
            defaultMessage="Loading Project"
            description="Main loading message"
            id="gui.loader.headline"
        />
    ),
    'gui.loader.creating': (
        <FormattedMessage
            defaultMessage="Creating Project"
            description="Main creating message"
            id="gui.loader.creating"
        />
    ),
    'pm.loader.playground': (
        <FormattedMessage
            defaultMessage="Loading Playground"
            description="Playground load message"
            id="pm.loader.playground"
        />
    )
};

const messages = defineMessages({
    generic: {
        defaultMessage: 'Loading project …',
        description: 'Initial generic loading message',
        id: 'tw.loader.generic'
    },
    projectData: {
        defaultMessage: 'Downloading project data …',
        description: 'Appears when loading project data',
        id: 'tw.loader.data'
    },
    assetsKnown: {
        defaultMessage: 'Downloading assets ({complete}/{total}) …',
        description: 'Appears when loading project assets and amount of assets is known',
        id: 'tw.loader.assets.known'
    },
    assetsUnknown: {
        defaultMessage: 'Downloading assets …',
        description: 'Appears when loading project assets but amount of assets is unknown',
        id: 'tw.loader.assets.unknown'
    }
});

const UTList = [
    'Minecraft is amazing!',
    'Evil larry will come into your closet at night.',
    'Why are you here, please, say hello for no reason',
    'heheheh, i see you',
    'freaky billy, that one is watching you',
    'I jumped into the amazing place',
    'Do you like dogs?',
    'Who are reading dese tips?',
    'I like turtles',
    'Did you know? The earth is flat!',
    'Why is the sky blue?',
    'I love dogs!',
    'Did you know? you are special!',
    'Why did the chicken cross the road?',
    'I am watching you sleep',
    'Do you like pancakes?',
    'Why is water wet?',
    'Have you ever seen a unicorn?',
    'Do you believe in magic?',
    'Why do we dream?',
    'this was made by KeyeTheWizard',
    'Did you know? KeyeTheWizard has made a lot of websites?',
    'weird tips are weird',
    'I am a loader tip',
    'Loading the loading screen… loading the loading',
    'there is a lot of these "tips", there are exactly {LENGTH} of them',
    'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
    'PebbleMod is cool',
    '@carters3421 on Scratch made the Purple Square Guy Sprite, its basically his mascot!',
    'Also check out <a style="color: lightgray;" href="https://www.ampmod.dev/">AmpMod</a>!',
    'PebbleMod is based off the source code of PenguinMod, which is based off TurboWarp, which is based off Scratch. M O D C E P T I O N.',
    'Crazy? I was crazy once. They locked me in a room, a rubber room. A rubber room with rats. And rats make me crazy.',
    "PebbleMod.",
    "I LOVE PENGUINMOD, AMPMOD, LIBREKITTEN, OMNIBLOCKS, SNAIL IDE AND ELECTRAMOD!!!",
    "In 2089, literally nothing will happen.",
    "Did you know? You can post your projects outside of the Snail IDE community. You can check it out.",
    "number 15 burger king foot lettuce",
    "nmsderp the goat",
    "Dogs",
    "penguinmod:menguinpod, pebblemod:mebblepod",
    "If the creator of PebbleMod (ktw44) enjoys your project, he will give you the COOL badge.",
    "The first project to be uploaded on PebbleMod that still exists is (idk) keep in mind this lasted through over 3 server changes",
    "PebbleMod Noticed ScratchDaPony :)",
    "@redspacecat is remaking Geometry Dash in Snail IDE, with level sharing!",
    "Blud is reading this tip 💀💀💀",
    "Dogs are cool.",
    "Suprising fact: PebbleMod used to have inconsistent coloring. :O",
    "T̸̮͎̿̏̇̾̑̒̑͐͠͠͝h̷̨͕̤͔̻̅̽̔́͋͐͑̄̈́̊̈́̕͘͘͠e̷͕̺͛͌̂͑͆́̈̀̽͂̄͋̉̈́ ̶̛̦̙͋̅͑̀̀͆̈́͋̃͆̕͘͜͝͝ṡ̸̛̮̺̣̻͖̥̀̓́̊͐̆̃̍̓̋̕͘͝ṅ̴̠͈̣͈̼͎͕͇̥̥̺͚͍͙̒̇̈́͝a̵̩̮͓̭̰͊̈́̑ͅi̴̢͙̖͍̘̙̭͕̺̩̙̼͊̃̂̓̆̅̂͋ļ̸̟̻̾͐̿̈́̋̓́̽̋̅̅̿̚̕͠s̵̬̥͑͑͊͝ ̷̢͈̲̹͇̪̹̤̯̟͚͍̣̭͈̐̌̀́́̈́̚ẅ̴̧̟͚̦͇͇̲̼̜̻̗̣̣̤́̂̾̉ͅi̵̭̰̘̽̆ļ̵̮̜̥̗̞̼̼̈́̓́l̶͍͌͋̅̔͘̚ ̴̛̛̖̪̗̗̞͓̱̱̻͔͈̗̘̉̄̋̐͐͘̚͜ͅr̵̡̧̫͍̭̩͒͌̈́̎̎͒͂̇̕ḯ̴̛̛̖̜͔̖͍̦̗͇̎̿̍͜͜ŝ̵̪̗͔͍̣͙͙͓̋̾̒̈́e̸̥̠͇̲̟̭͓͊ ̶̜͕̹̺͆͒͑̊̽̉͊̓͆̆̎̃̕͝ư̵̺͔͇̖̰̹̥̗̅̉͐̋̽͋̋̿̋p̸͍̫̿̄͗̏̐̈́ͅ.̷͔̰͕͚̹͉̲̍̈́",
    "Maybe in another universe, dogss will lose bones.",
    "A snail (or was it Bibi?) just ate your soul. /j (or is it?)",
    '<a style="color: lightgray;" href="https://scratch.mit.edu/users/Keyethewizard44/">KeyeTheWizard was here.</a>',
    'oh no cringe',
    'me when i wake up in the middle of the night<br/><img src="https://corsproxy.io/?https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FFZyQ8-eagAAunGr%3Fformat%3Djpg%26name%3Dmedium" width="50" height="50"/>',
    'The name of PebbleMod was inspired by an old Scratch 1.4 mod <small>(not gandi ide)</small>',
    '3 mods deep!',
        'BlueCatty is cool',
    '@carters3421 on Scratch made the Purple Square Guy Sprite, its basically his mascot!',
    'Also check out <a style="color: lightgray;" href="https://librekitten.org/">LibreKitten</a>!',
    'BlueCatty is based off the source code of Snail IDE, which is based off PenguinMod, which is based off TurboWarp, which is based off Scratch. c A T T Y M O D C E P T I O N.',
    'Crazy? I was crazy once. They locked me in a room, a rubber room. A rubber room with rats. And rats make me crazy.',
    "Snail IDE.",
    "I LOVE BATSCODING AND CRABSPROGRAMMING!!!",
    "In 2089, literally nothing will happen.",
    "Did you know? You can post your projects outside of the BlueCatty community. (if u wanna go here go to bluecattyexplore.lovable.app)",
    "number 15 burger king foot lettuce",
    "thepython555 the goat",
    "Cats",
    "penguinmod:menguinpod, snail-ide:ide-snail, bluecatty:cluebatty",
    "If the creator of BlueCatty (Keyethewizard44) enjoys your project, he will give you the COOL badge.",
    "The first project to be uploaded on Snail IDE that still exists is SnailGPT by Mr_rudy, keep in mind this lasted through over 3 server changes",
    "BlueCatty Noticed ScratchDaPony :)",
    "@redspacecat is remaking Geometry Dash in Snail IDE, with level sharing!",
    "Blud is reading this tip 💀💀💀",
    "Cats are cool.",
    "Suprising fact: Snail IDE used to have inconsistent coloring. :O",
    "T̸̮͎̿̏̇̾̑̒̑͐͠͠͝h̷̨͕̤͔̻̅̽̔́͋͐͑̄̈́̊̈́̕͘͘͠e̷͕̺͛͌̂͑͆́̈̀̽͂̄͋̉̈́ ̶̛̦̙͋̅͑̀̀͆̈́͋̃͆̕͘͜͝͝ṡ̸̛̮̺̣̻͖̥̀̓́̊͐̆̃̍̓̋̕͘͝ṅ̴̠͈̣͈̼͎͕͇̥̥̺͚͍͙̒̇̈́͝a̵̩̮͓̭̰͊̈́̑ͅi̴̢͙̖͍̘̙̭͕̺̩̙̼͊̃̂̓̆̅̂͋ļ̸̟̻̾͐̿̈́̋̓́̽̋̅̅̿̚̕͠s̵̬̥͑͑͊͝ ̷̢͈̲̹͇̪̹̤̯̟͚͍̣̭͈̐̌̀́́̈́̚ẅ̴̧̟͚̦͇͇̲̼̜̻̗̣̣̤́̂̾̉ͅi̵̭̰̘̽̆ļ̵̮̜̥̗̞̼̼̈́̓́l̶͍͌͋̅̔͘̚ ̴̛̛̖̪̗̗̞͓̱̱̻͔͈̗̘̉̄̋̐͐͘̚͜ͅr̵̡̧̫͍̭̩͒͌̈́̎̎͒͂̇̕ḯ̴̛̛̖̜͔̖͍̦̗͇̎̿̍͜͜ŝ̵̪̗͔͍̣͙͙͓̋̾̒̈́e̸̥̠͇̲̟̭͓͊ ̶̜͕̹̺͆͒͑̊̽̉͊̓͆̆̎̃̕͝ư̵̺͔͇̖̰̹̥̗̅̉͐̋̽͋̋̿̋p̸͍̫̿̄͗̏̐̈́ͅ.̷͔̰͕͚̹͉̲̍̈́",
    "Maybe in another universe, cats cannot meow forever, and they will be slow.",
    "A snail (or was it Bibi?) just ate your soul. /j (or is it?)",
    '<a style="color: lightgray;" href="https://scratch.mit.edu/users/o97doge/">o97doge was here.</a>',
    'oh no cringe',
    'me when i wake up in the middle of the night<br/><img src="https://corsproxy.io/?https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FFZyQ8-eagAAunGr%3Fformat%3Djpg%26name%3Dmedium" width="50" height="50"/>',
    'The name of BlueCatty was inspired by nmsderp who added the scratch trademark <small>(not gandi ide)</small>',
    '4 mods deep!',
      'KTWNM is cool',
    '@carters3421 on Scratch made the Purple Square Guy Sprite, its basically his mascot!',
    'Also check out <a style="color: lightgray;" href="https://ketey-ide.github.io/">Ketey IDE</a>! My old mod!',
    'KTWNumberMod is based off the source code of Snail IDE, which is based off PenguinMod, which is based off TurboWarp, which is based off Scratch. NUMBERCEPTION.',
    'Crazy? I was crazy once. They locked me in a room, a rubber room. A rubber room with rats. And rats make me crazy.',
    "Snail IDE.",
    "I LOVE MERRCODE!!!",
    "In 2100, literally nothing will happen.",
    "Did you know? You can post your projects outside of the KTWnumbermod community.",
    "number 15 burger king foot lettuce",
    "sharkpool the goat",
    "NumberBlocks",
    "penguinmod:menguinpod, snail-ide:ide-snail ktwnumbermod:mtwnumberkod",
    "If the creator of KTWNM (amadoucdiop-sketch or keyethewizard44) enjoys your project, he will give you the COOL badge.",
    "The first project to be uploaded that still exists is SnailGPT by Mr_rudy, keep in mind this lasted through over 3 server changes",
    "KTWNumberMod Noticed ScratchDaPony :)",
    "@redspacecat is remaking Geometry Dash in Snail IDE, with level sharing! :)",
    "Blud is reading this tip 💀💀💀",
    "Snails are cool.",
    "Suprising fact: KeyeTheWizardNumberMod used to have inconsistent coloring. :O",
    "T̸̮͎̿̏̇̾̑̒̑͐͠͠͝h̷̨͕̤͔̻̅̽̔́͋͐͑̄̈́̊̈́̕͘͘͠e̷͕̺͛͌̂͑͆́̈̀̽͂̄͋̉̈́ ̶̛̦̙͋̅͑̀̀͆̈́͋̃͆̕͘͜͝͝ṡ̸̛̮̺̣̻̀̓́̊͐̆̃̍̓̋̕͘͝ṅ̴̠͈̣͈̼͎͕͇̥̥̺͚͍͙̒̇̈́͝a̵̩̮͓̭̰͊̈́̑ͅi̴̢͙̖͍̘̙̭͕̺̩̙̼͊̃̂̓̆̅̂͋ļ̸̟̻̾͐̿̈́̋̓́̽̋̅̅̿̚̕͠s̵̬̥͑͑͊͝ ̷̢͈̲̹͇̪̹̤̯̟͚͍̣̭͈̐̌̀́́̈́̚ẅ̴̧̟͚̦͇͇̲̼̜̻̗̣̣̤́̂̾̉ͅi̵̭̰̘̽̆ļ̵̮̜̥̗̞̼̼̈́̓́l̶͍͌͋̅̔͘̚ ̴̛̛̖̪̗̗̞͓̱̱̻͔͈̗̘̉̄̋̐͐͘̚͜ͅr̵̡̧̫͍̭̩͒͌̈́̎̎͒͂̇̕ḯ̴̛̛̖̜͔̖͍̦̗͇̎̿̍͜͜ŝ̵̪̗͔͍̣͙͙͓̋̾̒̈́e̸̥̠͇̲̟̭͓͊ ̶̜͕̹̺͆͒͑̊̽̉͊̓͆̆̎̃̕͝ư̵̺͔͇̖̰̹̥̗̅̉͐̋̽͋̋̿̋p̸͍̫̿̄͗̏̐̈́ͅ.̷͔̰͕͚̹͉̲̍̈́",
    "Maybe in another universe, NumberBlocks get to meet each other",
    'Join the KTWnumbermod revolution and code like never before!',
    'Elevate your scratch coding experience with this mod.',
    "A numberblock (or was it Bibi?) just ate your soul. /j (or is it?)",
    '<a style="color: lightgray;" href="https://scratch.mit.edu/users/o97doge/">o97doge was here in snail ide.</a>',
    'oh no cringe',
    'me when i wake up in the middle of the night<br/><img src="https://corsproxy.io/?https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FFZyQ8-eagAAunGr%3Fformat%3Djpg%26name%3Dmedium" width="50" height="50"/>',
    'The name of KTWNumberMod was inspired by an old Scratch 1.4 mod <small>(not gandi ide)</small>',
    '4 mods deep!',
    '<a style="color: #C1E5FF" href="https://github.com/JeremyGamer13">JeremyGamer13 THE GOAT!!! MORE!</a>',
    'With KTWNumberMod, get a new scratch exeprience.',
    'FluxWarp, Ketey IDE, and more snail ide forks are the ultra of Snail IDE forks.',
    '<img style="width:10%" src="https://yt3.googleusercontent.com/ytc/AIdro_lNJe7TgsqBpu8k2X2So9hJ62SUaNkbspJDKiXY-pw6LqY=s900-c-k-c0x00ffffff-no-rj"><br>Mamadou Segpa is the Supporter of ElectraMod! /j',
    'You have lost The Game',
    'this is carters mod no flag https://carters3421.github.io/CarMod/editor.html',
    "this mod exists and has it's a mod of its numberblock oc (the bunny/rabbit one on scratch).",
    "dave the magical cheese wizard",
    "apfelmus.",
    "there's another username easter egg that isn't \"your mom\".",
    "Did you know? 1981 was the year that",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "i'm running out of tips help me",
    "hello",
    "dinosaurmod was originally supposed to be a Turbowarp version of PenguinMod",
    "*insert tip*",
    "this is not a tip",
    "the",
    "idk",
    "all mods are cool",
    "this mod is inspired by Snail-IDE",
    "Want to contribute to this mod? Check out the GitHub repository!",
    "KTWNumberMod is not a mod of PenguinMod",
    'what',
    "The default sprite is called NumberBlock KTW.",
    "this mod unexists /j",
    "this can be a tip for a dollar",
    "apfelmus.",
    "there's another username easter egg that isn't \"your mom\".",
    "Did you know? 1981 was the year that",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!",
    "i'm not running out of tips",
    "lol",
    "ktwnumbermod was originally supposed to be a penguinmod version of snail ide",
    "tip inserted",
    "this is a tip",
    "Fact: The start of july is the mascot birthday",
    "Dashing profile...",
    "Keeping an eye on the numberblocks...",
    "Writing on a paper...",
    "Eat, Sleep, Write, Repeat",
    "Eating...",
    "Tip: You should change your name to \"yourmom\" in the editor!",
    "Tip: Using colored custom blocks can help clean up your code.",
    "Fun fact: KTWNumberMod's birthday is December 5th!",
    "Fun fact: Honey bees can fly up to 15 miles per hour, or 24 kilometers per hour for the metric system nerds.",
    "Fun fact: Romulus, often called the founder of Rome, was (most likely) not real. His name is Rom (Rome) + ul (little) + us.",
    "Fun fact: Livius Andronicus (born ~284 BCE) is considered to have been the founder of Roman literature",
    "Can you find the secrets hidden around the site?",
    "I LOVE DARK MODE!!!!",
    "Did you know you can get your own extensions added to KTWNumberMod? Check out the extensions repository!",
    "KTWNumberMod's home page is made in Ireland! :3",
    "We handle more than 300 million requests a month!",
    "An offline KTWNumberMod app is in development!",
    "Want to contribute to This Mod? Go to the Github repository at \"https://github.com/KTWNumberMod\"",
    "PenguinMod has a Discord server that you can join at \"https://discord.gg/hz6wT5b6t5\"",
    ":trollface:",
    "You should read the uploading rules at penguinmod if you haven't already.",
    "You can help support PenguinMod by going to \"https://penguinmod.com/support\". No pressure :)",
    "The shortest tip just says \"21\"",
    "What's 9 + 10?",
    "21",
    "yea yea get on with it",
    "Did you know? The",
    "Want to contribute to This Mod or DinoMod? Check out the GitHub repository!",
    "You can get a special badge for reporting vulnerabilities in this repo.",
    "You can get a badge for getting lots of votes, likes, followers, or having a project featured.",
    "Fixing all of the grammar errors, lol",
    "Fun fact: This is not a fun fact.",
    "Fun fact: You are looking at a screen.",
    "Fun fact: the ktwnumbermod developers can't spell correctly :trollface:",
    "Fun fact: The numberblock's name is KeyeTheWizard NumberBlock.",
    "Fun fact: Penguins can beat olympic swimmers at swimming!",
    "Fun fact: Penguins have feathers instead of fur to stay even warmer!",
    "Fun fact: The front-facing penguin costume was added to PM thanks to a project asking for it!",
    "Fun fact: Penguins love to funk with the tunes!",
    "dont ever call me a poopy head",
    "Fun fact: The first project on PenguinMod was titled \"doo doo\", and was published by JGamerTesting.",
    "I LOVE SNAIL IDE!",
    "Fun fact: Pang the penguin can fly!",
    "Did you know? There are over fifty thousand projects on PenguinMod!",
    "Did you know? Around 400 projects are uploaded daily on PenguinMod.",
    "Want to see a library of assets? See library.penguinmod.com for some.",
    "There are just too many tips... ",
    "derpygamer2142 was here",
    "False, joke or spam reports are bannable. Please read the guidelines for allowed content.",
    "i can't believe real life copied penguinmod",
    "PenguinMod is built off of Turbowarp, which is built off of Scratch! Blockception!",
    "i am a tip",
    "Support PenguinMod! You get a special badge, cool purple text and exclusive sneakpeeks! Email us with your username once you've done it!",
    "these dont need to be silly do they?",
    "i wanted to help this mod so i am adding more tips to this scratch mod :trol:",
    "you need some game ideas? try making a penguin bounce or maybe a penguin platformer? or maybe a penguin penguin?",
    "We have a great community of extension builders, feel free to chat with them in the Discord server!",
    "Also try Scratch Everywhere!",
    "We store over 600 gigabytes of project data!",
    "Fun fact: This tip is very long and as you continue to read it, you are wasting your time. The fact that you are still reading implies that you think there is something more interesting to be read, which there is not if you read this tip more you will lose 1m hours of your time so stop reading this now please.",
    "Snail IDE.",
    "I LOVE PENGUINMOD!!!",
    "In 2089, literally nothing will happen.",
    "Did you know? You can post your projects outside of the community.",
    "number 21 burger king foot lettuce",
    "thepython555 the goat",
    "Snails",
    "Inail SDE or IDE Snail was never real. Ignore it.",
    "If the creator of Snail IDE (Mr_rudy) enjoys your project, he will give you the COOL badge.",
    "There are just more than 100 tips!",
    "The first project to be uploaded that still exists is SnailGPT by Mr_rudy, keep in mind this lasted through over 3 server changes this tip repeated",
    "Snail IDE Noticed ScratchDaPony :)",
    "Crazy? I was crazy once, they locked me in a room, a rubber room, a rubber room with rats, and rats make me crazy.",
    "@redspacecat is remaking Geometry Dash in Snail IDE, with level sharing!",
    'There is a lot of tips because i got them from scratch mods!',
    'some bugs may be fixed',
    'KTWNumberMod has an originchats server that you can join at https://originchats.com/app/keyethewizardshost.host.originchats.com/general'
];

// Replace the placeholder with the actual length
UTList[25] = UTList[25].replace('{LENGTH}', UTList.length);
let unhelpfulTip = UTList[Math.floor(Math.random() * UTList.length)]; // abrivated into UT for "unhelpful tips"

class LoaderComponent extends React.Component {
    constructor (props) {
        super(props);
        this._state = 0;
        this.progress = 0;
        this.complete = 0;
        this.total = 0;
        bindAll(this, [
            'barInnerRef',
            'handleProgressChange',
            'messageRef'
        ]);
    }
    componentDidMount () {
        if (!isScratchDesktop()) {
            progressMonitor.setProgressHandler(this.handleProgressChange);
        }
        this.updateMessage();
    }
    componentDidUpdate () {
        this.update();
    }
    componentWillUnmount () {
        // force completion
        this.progress = 1;
        this.update();
        progressMonitor.setProgressHandler(() => {});
    }
    handleProgressChange (state, progress, complete, total) {
        if (state !== this._state) {
            this._state = state;
            this.updateMessage();
        }
        this.progress = progress;
        this.complete = complete;
        this.total = total;
        this.update();
    }
    update () {
        if (this.barInner) {
            this.barInner.style.width = `${this.progress * 100}%`;
        }
        if (this._state === 2) {
            this.updateMessage();
        }
    }
    updateMessage () {
        if (this._state === 0) {
            this.message.textContent = this.props.intl.formatMessage(messages.generic);
        } else if (this._state === 1) {
            this.message.textContent = this.props.intl.formatMessage(messages.projectData);
        } else if (this.total > 0) {
            this.message.textContent = this.props.intl.formatMessage(messages.assetsKnown, {
                complete: this.complete,
                total: this.total
            });
        } else {
            this.message.textContent = this.props.intl.formatMessage(messages.assetsUnknown);
        }
    }
    barInnerRef (element) {
        this.barInner = element;
    }
    messageRef (element) {
        this.message = element;
    }
    render () {
        return (
            <div
                className={classNames(styles.background, {
                    [styles.fullscreen]: this.props.isFullScreen
                })}
            >
                <div className={styles.container}>
                    <div className={styles.blockAnimation}>
                        <img
                            className={styles.topBlock}
                            src={topBlock}
                        />
                        <img
                            className={styles.middleBlock}
                            src={middleBlock}
                        />
                        <img
                            className={styles.bottomBlock}
                            src={bottomBlock}
                        />
                    </div>
                    <div className={styles.title}>
                        {mainMessages[this.props.messageId]}
                    </div>
                    <div className={styles.messageContainerOuter}>
                        <div
                            className={styles.messageContainerInner}
                            ref={this.messageRef}
                        />
                    </div>
                    <div>
                    <div>{unhelpfulTip}</div>
                    </div>
                    {!isScratchDesktop() && (
                        <div className={styles.twProgressOuter}>
                            <div
                                className={styles.twProgressInner}
                                ref={this.barInnerRef}
                            />
                        </div>
                    )}
                </div>
            </div>
        );
    }
}

LoaderComponent.propTypes = {
    isFullScreen: PropTypes.bool,
    intl: intlShape.isRequired,
    messageId: PropTypes.string
};
LoaderComponent.defaultProps = {
    isFullScreen: false,
    messageId: 'gui.loader.headline'
};

export default injectIntl(LoaderComponent);
