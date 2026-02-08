// UI模块 - 处理界面显示和交互

var channelInfoTimeout = null;

// 更新频道信息
function updateChannelInfo(channel) {
    var channelNumber = document.getElementById("channel-number");
    var channelName = document.getElementById("channel-name");
    var channelLogo = document.getElementById("channel-logo");

    channelNumber.textContent = (currentChannelIndex + 1) + "/" + playlist.length;
    channelName.textContent = channel.displayName || channel.name || "未知频道";

    if (channel.logo) {
        channelLogo.src = channel.logo;
        channelLogo.style.display = "block";
    } else {
        channelLogo.style.display = "none";
    }
}

// 显示频道信息
function showChannelInfo() {
    var channelInfo = document.getElementById("channel-info");
    var programInfo = document.getElementById("program-info");
    channelInfo.classList.remove("hidden");
    programInfo.classList.remove("hidden");

    if (channelInfoTimeout) {
        clearTimeout(channelInfoTimeout);
    }

    channelInfoTimeout = setTimeout(function () {
        channelInfo.classList.add("hidden");
        programInfo.classList.add("hidden");
    }, 5000);
}

// 隐藏频道信息
function hideChannelInfo() {
    var channelInfo = document.getElementById("channel-info");
    var programInfo = document.getElementById("program-info");
    channelInfo.classList.add("hidden");
    programInfo.classList.add("hidden");
}

// 显示消息
function showMsg(text) {
    var statusMsg = document.getElementById("status-msg");
    statusMsg.textContent = text;

    var channelInfo = document.getElementById("channel-info");
    channelInfo.classList.remove("hidden");

    if (channelInfoTimeout) {
        clearTimeout(channelInfoTimeout);
    }

    channelInfoTimeout = setTimeout(function () {
        channelInfo.classList.add("hidden");
        var programInfo = document.getElementById("program-info");
        programInfo.classList.add("hidden");
    }, 5000);
}

// 播放列表页面相关变量
var isPlaylistVisible = false;
var currentPlaylistLevel = 0; // 0: 分组, 1: 频道, 2: 节目单
var currentGroupIndex = 0;
var currentChannelInGroupIndex = 0;
var currentProgramIndex = 0;
var isFirstEnterProgramList = true;

// 显示播放列表
function showPlaylist() {
    isPlaylistVisible = true;
    currentPlaylistLevel = 0;
    currentGroupIndex = 0;
    currentChannelInGroupIndex = 0;

    var playlistPage = document.getElementById('playlist-page');
    playlistPage.classList.add('show');

    renderGroupList();
}

// 隐藏播放列表
function hidePlaylist() {
    isPlaylistVisible = false;
    var playlistPage = document.getElementById('playlist-page');
    playlistPage.classList.remove('show');
}

// 渲染分组列表
function renderGroupList() {
    var content = document.getElementById('playlist-content');
    var title = document.getElementById('playlist-title');

    title.textContent = '频道分组';
    content.innerHTML = '';

    var groupNames = Object.keys(channelGroups);

    groupNames.forEach(function (groupName, index) {
        var item = document.createElement('div');
        item.className = 'playlist-item ' + (index === currentGroupIndex ? 'selected' : '');

        item.onclick = function () {
            currentGroupIndex = index;
            currentPlaylistLevel = 1;
            currentChannelInGroupIndex = 0;
            renderChannelList();
        };

        item.tabIndex = 0;

        var name = document.createElement('div');
        name.className = 'item-name';
        name.textContent = groupName;

        var info = document.createElement('div');
        info.className = 'item-info';
        info.textContent = channelGroups[groupName].length + ' 个频道';

        item.appendChild(name);
        item.appendChild(info);
        content.appendChild(item);
    });

    content.style.overflowY = 'auto';
    content.style.maxHeight = '600px';

    var selectedItem = content.querySelector('.playlist-item.selected');
    if (selectedItem) {
        selectedItem.focus();
        selectedItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// 渲染频道列表
function renderChannelList() {
    var content = document.getElementById('playlist-content');
    var title = document.getElementById('playlist-title');

    var groupNames = Object.keys(channelGroups);
    var currentGroupName = groupNames[currentGroupIndex];
    var channels = channelGroups[currentGroupName];

    title.textContent = currentGroupName + ' - 频道列表';
    content.innerHTML = '';

    channels.forEach(function (channel, index) {
        var item = document.createElement('div');
        item.className = 'playlist-item ' + (index === currentChannelInGroupIndex ? 'selected' : '');

        item.onclick = function () {
            currentChannelInGroupIndex = index;
            currentPlaylistLevel = 2;
            currentProgramIndex = 0;
            isFirstEnterProgramList = true;
            renderProgramList(channel);
        };

        item.tabIndex = 0;

        var name = document.createElement('div');
        name.className = 'item-name';
        name.textContent = channel.displayName || channel.name || '未知频道';

        var info = document.createElement('div');
        info.className = 'item-info';
        info.textContent = '点击查看节目单';

        item.appendChild(name);
        item.appendChild(info);
        content.appendChild(item);
    });

    content.style.overflowY = 'auto';
    content.style.maxHeight = '600px';

    var selectedItem = content.querySelector('.playlist-item.selected');
    if (selectedItem) {
        selectedItem.focus();
        selectedItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// 渲染节目单列表
function renderProgramList(channel) {
    var content = document.getElementById('playlist-content');
    var title = document.getElementById('playlist-title');

    title.textContent = (channel.displayName || channel.name || '未知频道') + ' - 节目单';
    content.innerHTML = '';

    var programs = getChannelPrograms(channel.name);

    if (programs.length === 0) {
        var noPrograms = document.createElement('div');
        noPrograms.className = 'playlist-item';
        noPrograms.innerHTML = '<div class="item-name">暂无节目信息</div>';
        content.appendChild(noPrograms);
        return;
    }

    var now = new Date();
    var currentPlayingProgramIndex = 0;
    var foundCurrentProgram = false;

    programs.forEach(function (program, index) {
        var item = document.createElement('div');
        var className = 'program-item';

        if (now >= program.start && now < program.stop) {
            className += ' current';
            currentPlayingProgramIndex = index;
            foundCurrentProgram = true;
        }

        if (index === currentProgramIndex) {
            className += ' selected';
        }

        item.className = className;
        item.tabIndex = 0;

        var time = document.createElement('div');
        time.className = 'program-time';
        time.textContent = formatTime(program.start) + ' - ' + formatTime(program.stop);

        var name = document.createElement('div');
        name.className = 'program-name';
        name.textContent = program.name;

        item.appendChild(time);
        item.appendChild(name);
        content.appendChild(item);
    });

    if (isFirstEnterProgramList && foundCurrentProgram) {
        currentProgramIndex = currentPlayingProgramIndex;
        isFirstEnterProgramList = false;
        var allItems = content.querySelectorAll('.program-item');
        allItems.forEach(function (item, index) {
            if (index === currentProgramIndex) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    content.style.overflowY = 'auto';
    content.style.maxHeight = '600px';

    var selectedItem = content.querySelector('.program-item.selected');
    if (selectedItem) {
        selectedItem.focus();
        selectedItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// 处理播放列表导航
function handlePlaylistNavigation(direction) {
    var groupNames = Object.keys(channelGroups);

    if (currentPlaylistLevel === 0) {
        currentGroupIndex += direction;
        if (currentGroupIndex < 0) currentGroupIndex = groupNames.length - 1;
        if (currentGroupIndex >= groupNames.length) currentGroupIndex = 0;
        renderGroupList();
    } else if (currentPlaylistLevel === 1) {
        var currentGroupName = groupNames[currentGroupIndex];
        var channels = channelGroups[currentGroupName];

        currentChannelInGroupIndex += direction;
        if (currentChannelInGroupIndex < 0) currentChannelInGroupIndex = channels.length - 1;
        if (currentChannelInGroupIndex >= channels.length) currentChannelInGroupIndex = 0;
        renderChannelList();
    } else if (currentPlaylistLevel === 2) {
        var currentGroupName = groupNames[currentGroupIndex];
        var channels = channelGroups[currentGroupName];
        var selectedChannel = channels[currentChannelInGroupIndex];
        var programs = getChannelPrograms(selectedChannel.name);

        currentProgramIndex += direction;
        if (currentProgramIndex < 0) currentProgramIndex = programs.length - 1;
        if (currentProgramIndex >= programs.length) currentProgramIndex = 0;
        renderProgramList(selectedChannel);
    }
}

// 处理播放列表选择
function handlePlaylistSelect() {
    console.log('handlePlaylistSelect called, currentPlaylistLevel:', currentPlaylistLevel);

    if (currentPlaylistLevel === 0) {
        console.log('Entering channel list for group:', currentGroupIndex);
        currentPlaylistLevel = 1;
        currentChannelInGroupIndex = 0;
        renderChannelList();
    } else if (currentPlaylistLevel === 1) {
        console.log('Playing channel:', currentChannelInGroupIndex);
        var groupNames = Object.keys(channelGroups);
        var currentGroupName = groupNames[currentGroupIndex];
        var channels = channelGroups[currentGroupName];
        var selectedChannel = channels[currentChannelInGroupIndex];

        var channelIndex = playlist.findIndex(function (channel) {
            return channel.url === selectedChannel.url;
        });

        if (channelIndex !== -1) {
            hidePlaylist();
            playChannel(channelIndex);
        }
    }
}

// 处理返回键
function handlePlaylistBack() {
    if (currentPlaylistLevel === 2) {
        currentPlaylistLevel = 1;
        renderChannelList();
    } else if (currentPlaylistLevel === 1) {
        currentPlaylistLevel = 0;
        renderGroupList();
    } else {
        hidePlaylist();
    }
}
