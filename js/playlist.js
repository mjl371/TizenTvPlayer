// 播放列表模块 - 处理播放列表加载、解析和频道管理

var playlist = [];
var channelGroups = {};
var currentChannelIndex = 0;

// 加载播放列表
async function loadPlaylist() {
    var xhr = new XMLHttpRequest();
    var url = config.m3uUrl || 'playlist.m3u';
    xhr.open('GET', url, true);
    xhr.onload = async function () {
        if (xhr.status === 200) {
            var content = xhr.responseText;
            if (config.epgSource === 'm3u') {
                extractEpgUrl(content);
            }
            parseM3U(content);
            if (playlist.length > 0) {
                // 先播放频道，不等待EPG加载
                await playChannel(0);
                // 然后在后台加载EPG
                if (config.epgSource === 'config' && config.epgUrl) {
                    loadEpgData(config.epgUrl);
                } else {
                    loadEpgData();
                }
            } else {
                showMsg("播放列表为空");
            }
        } else {
            showMsg("加载播放列表失败");
        }
    };
    xhr.onerror = function () {
        showMsg("加载播放列表错误");
    };
    xhr.send();
}

// 解析M3U文件
function parseM3U(content) {
    var lines = content.split('\n');
    var currentChannel = null;

    playlist = [];
    channelGroups = {};

    for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();

        if (line.startsWith('#EXTINF:')) {
            currentChannel = {};
            var tvgNameMatch = line.match(/tvg-name="([^"]*)"/);
            var tvgLogoMatch = line.match(/tvg-logo="([^"]*)"/);
            var groupTitleMatch = line.match(/group-title="([^"]*)"/);
            var nameMatch = line.match(/,([^,]*)$/);

            if (tvgNameMatch) currentChannel.name = tvgNameMatch[1];
            if (tvgLogoMatch) currentChannel.logo = tvgLogoMatch[1];
            if (groupTitleMatch) currentChannel.group = groupTitleMatch[1];
            if (nameMatch && nameMatch[1]) currentChannel.displayName = nameMatch[1].trim();
        } else if (line && !line.startsWith('#') && currentChannel) {
            currentChannel.url = line;
            playlist.push(currentChannel);

            // 按分组归类
            var groupName = currentChannel.group || '未分组';
            if (!channelGroups[groupName]) {
                channelGroups[groupName] = [];
            }
            channelGroups[groupName].push(currentChannel);

            currentChannel = null;
        }
    }

    console.log("解析完成，共 " + playlist.length + " 个频道");
    console.log("分组情况:", channelGroups);
}

// 切换频道
function switchChannel(direction) {
    var newIndex = currentChannelIndex + direction;
    if (newIndex < 0) newIndex = playlist.length - 1;
    if (newIndex >= playlist.length) newIndex = 0;

    playChannel(newIndex);
}

// 播放指定频道
async function playChannel(index) {
    if (index < 0 || index >= playlist.length) return;

    currentChannelIndex = index;
    var channel = playlist[index];

    updateChannelInfo(channel);
    updateProgramInfo(channel.name);
    showChannelInfo();

    startProgramUpdate(channel.name);

    // 停止当前播放器
    stopCurrentPlayer();

    // 播放新频道
    await playUrl(channel.url);
}

// 获取频道节目列表
function getChannelPrograms(channelName) {
    var programs = [];
    if (!epgData) return programs;

    var now = new Date();
    var twelveHoursLater = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    var twelveHoursEarlier = new Date(now.getTime() - 12 * 60 * 60 * 1000);

    for (var channelId in epgData) {
        var channel = epgData[channelId];
        if (channel.name === channelName) {
            for (var i = 0; i < channel.programs.length; i++) {
                var program = channel.programs[i];
                if ((program.start >= twelveHoursEarlier && program.start <= twelveHoursLater) ||
                    (program.stop >= twelveHoursEarlier && program.stop <= twelveHoursLater)) {
                    programs.push(program);
                }
            }
        }
    }

    // 按开始时间排序
    programs.sort(function (a, b) {
        return a.start - b.start;
    });

    return programs;
}
