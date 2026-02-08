var epgUrl = "";
var epgData = null;
var programUpdateInterval = null;

function extractEpgUrl(content) {
    var match = content.match(/x-tvg-url="([^"]*)"/);
    if(match && match[1]) {
        epgUrl = match[1];
    }
}

function loadEpgData(url) {
    var epgLoadUrl = url || epgUrl;
    if(!epgLoadUrl) {
        return;
    }
    
    console.log("正在加载节目单...");
    
    var xhr = new XMLHttpRequest();
    xhr.open('GET', epgLoadUrl, true);
    xhr.responseType = 'arraybuffer';
    xhr.onload = function() {
        if(xhr.status === 200) {
            if(epgLoadUrl.includes('.xml.gz')) {
                decompressGzip(xhr.response);
            } else {
                var decoder = new TextDecoder();
                var xmlString = decoder.decode(xhr.response);
                parseEpgXml(xmlString);
            }
        } else {
            console.log("节目单加载失败");
        }
    };
    xhr.onerror = function() {
        console.log("加载EPG错误");
    };
    xhr.send();
}

function decompressGzip(data) {
    try {
        var compressed = new Uint8Array(data);
        var decompressed = pako.ungzip(compressed);
        var decoder = new TextDecoder('utf-8');
        var xmlString = decoder.decode(decompressed);
        parseEpgXml(xmlString);
    } catch(e) {
        console.log("解压EPG失败: " + e.message);
    }
}

function parseEpgXml(xmlString) {
    try {
        var parser = new DOMParser();
        var xmlDoc = parser.parseFromString(xmlString, "text/xml");
        
        epgData = {};
        
        var channels = xmlDoc.getElementsByTagName("channel");
        for(var i = 0; i < channels.length; i++) {
            var channel = channels[i];
            var channelId = channel.getAttribute("id");
            var displayNames = channel.getElementsByTagName("display-name");
            if(displayNames.length > 0) {
                epgData[channelId] = {
                    id: channelId,
                    name: displayNames[0].textContent,
                    programs: []
                };
            }
        }
        
        var programmes = xmlDoc.getElementsByTagName("programme");
        for(var i = 0; i < programmes.length; i++) {
            var programme = programmes[i];
            var channelId = programme.getAttribute("channel");
            var startTime = parseEpgTime(programme.getAttribute("start"));
            var stopTime = parseEpgTime(programme.getAttribute("stop"));
            var titles = programme.getElementsByTagName("title");
            var programName = titles.length > 0 ? titles[0].textContent : "未知节目";
            
            if(epgData[channelId]) {
                epgData[channelId].programs.push({
                    start: startTime,
                    stop: stopTime,
                    name: programName
                });
            }
        }
    } catch(e) {
        console.log("解析EPG XML失败: " + e.message);
    }
    
    // EPG加载完成后，更新当前播放节目的节目单
    if(typeof playlist !== 'undefined' && playlist.length > 0 && typeof currentChannelIndex !== 'undefined') {
        var currentChannel = playlist[currentChannelIndex];
        if(currentChannel) {
            updateProgramInfo(currentChannel.name);
            console.log('EPG加载完成，已更新节目单:', currentChannel.name);
        }
    }
}

function parseEpgTime(timeStr) {
    var match = timeStr.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\s*([+-]\d{4})?$/);
    if(match) {
        var year = parseInt(match[1]);
        var month = parseInt(match[2]) - 1;
        var day = parseInt(match[3]);
        var hour = parseInt(match[4]);
        var minute = parseInt(match[5]);
        var second = parseInt(match[6]);
        return new Date(year, month, day, hour, minute, second);
    }
    return new Date();
}

function getCurrentProgram(channelName) {
    if(!epgData) return null;
    
    var now = new Date();
    
    for(var channelId in epgData) {
        var channel = epgData[channelId];
        if(channel.name === channelName) {
            for(var i = 0; i < channel.programs.length; i++) {
                var program = channel.programs[i];
                if(now >= program.start && now < program.stop) {
                    return {
                        current: program,
                        prev: i > 0 ? channel.programs[i - 1] : null,
                        next: i < channel.programs.length - 1 ? channel.programs[i + 1] : null
                    };
                }
            }
        }
    }
    return null;
}

function updateProgramInfo(channelName) {
    console.log('更新节目单:', channelName, 'EPG数据:', epgData ? '已加载' : '未加载');
    
    var programs = getCurrentProgram(channelName);
    
    var prevTime = document.querySelector("#program-prev .program-time");
    var prevName = document.querySelector("#program-prev .program-name");
    var currentTime = document.querySelector("#program-current .program-time");
    var currentName = document.querySelector("#program-current .program-name");
    var nextTime = document.querySelector("#program-next .program-time");
    var nextName = document.querySelector("#program-next .program-name");
    
    if(programs && programs.current) {
        console.log('找到节目信息:', programs.current.name);
        // 更新上一个节目
        if(programs.prev) {
            prevTime.textContent = formatTime(programs.prev.start) + " - " + formatTime(programs.prev.stop);
            prevName.textContent = programs.prev.name;
        } else {
            prevTime.textContent = "--:-- - --:--";
            prevName.textContent = "无上一个节目";
        }
        
        // 更新当前节目
        currentTime.textContent = formatTime(programs.current.start) + " - " + formatTime(programs.current.stop);
        currentName.textContent = programs.current.name;
        
        // 更新下一个节目
        if(programs.next) {
            nextTime.textContent = formatTime(programs.next.start) + " - " + formatTime(programs.next.stop);
            nextName.textContent = programs.next.name;
        } else {
            nextTime.textContent = "--:-- - --:--";
            nextName.textContent = "无下一个节目";
        }
    } else {
        // 无节目信息时的默认显示
        prevTime.textContent = "--:-- - --:--";
        prevName.textContent = "无节目信息";
        currentTime.textContent = "--:-- - --:--";
        currentName.textContent = "暂无节目信息";
        nextTime.textContent = "--:-- - --:--";
        nextName.textContent = "无节目信息";
    }
}

function formatTime(date) {
    var hours = date.getHours().toString().padStart(2, '0');
    var minutes = date.getMinutes().toString().padStart(2, '0');
    return hours + ":" + minutes;
}

function startProgramUpdate(channelName) {
    if(programUpdateInterval) {
        clearInterval(programUpdateInterval);
    }
    
    // programUpdateInterval = setInterval(function() {
    //     updateProgramInfo(channelName);
    // }, 10000);
}

function stopProgramUpdate() {
    if(programUpdateInterval) {
        clearInterval(programUpdateInterval);
        programUpdateInterval = null;
    }
}