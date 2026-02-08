// 主入口模块 - 初始化应用和键盘事件处理

var init = async function () {
    console.log("TV Player init...");

    // 加载配置
    loadConfig();

    // 设置默认播放器类型
    currentPlayerType = config.defaultPlayer;

    // 初始化配置事件
    initConfigEvents();

    await loadPlaylist();

    try {
        tizen.tvinputdevice.registerKey("ChannelUp");
        tizen.tvinputdevice.registerKey("ChannelDown");
    } catch (e) {
        console.error("注册失败: ", e);
    }

    window.addEventListener('keydown', function (e) {
        if (e.keyCode === 10009) { // 返回键
            if (isConfigPageVisible) {
                hideConfigPage();
            } else if (isPlaylistVisible) {
                handlePlaylistBack();
            } else {
                tizen.application.getCurrentApplication().exit();
            }
        }
        if (e.keyCode === 40 || e.keyCode === 427) { // 下键
            if (isConfigPageVisible) {
                handleConfigKeydown(e);
            } else if (isPlaylistVisible) {
                handlePlaylistNavigation(1);
            } else {
                switchChannel(1);
            }
        }
        if (e.keyCode === 38 || e.keyCode === 428) { // 上键
            if (isConfigPageVisible) {
                handleConfigKeydown(e);
            } else if (isPlaylistVisible) {
                handlePlaylistNavigation(-1);
            } else {
                switchChannel(-1);
            }
        }

        if (e.keyCode === 37) { // 左键
            if (isConfigPageVisible) {
                handleConfigKeydown(e);
            } else if (!isConfigPageVisible && !isPlaylistVisible) {
                showConfigPage();
            }
        }
        if (e.keyCode === 39) { // 右键
            if (isConfigPageVisible) {
                handleConfigKeydown(e);
            } else if (!isConfigPageVisible && !isPlaylistVisible) {
                showConfigPage();
            } else if (isPlaylistVisible && currentPlaylistLevel === 1) {
                // 在频道列表页面，按右键进入节目单
                var groupNames = Object.keys(channelGroups);
                var currentGroupName = groupNames[currentGroupIndex];
                var channels = channelGroups[currentGroupName];
                var selectedChannel = channels[currentChannelInGroupIndex];
                currentPlaylistLevel = 2;
                currentProgramIndex = 0;
                isFirstEnterProgramList = true;
                renderProgramList(selectedChannel);
            }
        }
        if (e.keyCode === 13) { // 确定键
            if (isConfigPageVisible) {
                handleConfigKeydown(e);
            } else if (isPlaylistVisible) {
                handlePlaylistSelect();
            } else {
                showPlaylist();
            }
        }
        if (e.keyCode === 32) { // 空格键
            showConfigPage();
        }

    });
};

window.onload = init;
