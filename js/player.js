// 播放器模块 - 处理AVPlay和MPEGTS播放器

var currentPlayerType = 'mpegts'; // avplay 或 mpegts
var mpegtsPlayer = null;

// AVPlay播放器
function preparePlayer(url) {
    try {
        // 确保隐藏video元素，显示avplay-object
        var videoElement = document.getElementById("shaka-video");
        var avplayElement = document.getElementById("avplay-object");
        videoElement.style.display = "none";
        avplayElement.style.display = "block";
        
        // 先关闭之前的AVPlay实例
        try {
            webapis.avplay.close();
        } catch (e) {
            // 忽略错误
        }
        
        webapis.avplay.open(url);
        webapis.avplay.setDisplayRect(0, 0, 1920, 1080);

        var listener = {
            onbufferingstart: function () {
                showMsg("正在缓冲...");
            },
            onbufferingcomplete: function () {
                showMsg("缓冲完成，正在播放");
                setTimeout(function () {
                    hideChannelInfo();
                }, 2000);
            },
            onerror: function (error) {
                showMsg("播放错误: " + JSON.stringify(error));
            },
            onstreamcompleted: function () {
                webapis.avplay.stop();
                showMsg("播放已结束");
            }
        };
        webapis.avplay.setListener(listener);

        webapis.avplay.prepareAsync(function () {
            webapis.avplay.play();
        }, function (err) {
            showMsg("准备失败: " + err.name);
        });

    } catch (e) {
        showMsg("AVPlay 异常: " + e.message);
    }
}

// MPEGTS播放器
async function prepareMpegtsPlayer(url) {
    try {
        // 显示video元素，隐藏avplay-object
        var videoElement = document.getElementById("shaka-video");
        var avplayElement = document.getElementById("avplay-object");
        videoElement.style.display = "block";
        avplayElement.style.display = "none";
        
        // 先销毁之前的MPEGTS播放器实例
        if (mpegtsPlayer) {
            mpegtsPlayer.destroy();
            mpegtsPlayer = null;
        }

        showMsg("正在使用MPEGTS播放器播放...");

        // 创建播放器实例
        var player = mpegts.createPlayer({
            type: 'mse',
            isLive: true,
            url: url
        });

        player.attachMediaElement(videoElement);
        player.load();

        // 播放处理
        player.play().catch(e => {
            console.log("自动播放被拦截，请手动点击播放");
        });

        // 错误监听
        player.on(mpegts.Events.ERROR, (type, detail, info) => {
            console.error('播放器报错:', type, detail, info);
            showMsg("MPEGTS播放器错误: " + detail);
        });

        // 加载事件
        player.on(mpegts.Events.LOADING, () => {
            console.log('MPEGTS播放器: 加载中');
            showMsg("MPEGTS播放器加载中...");
        });

        // 播放事件
        player.on(mpegts.Events.PLAY, () => {
            console.log('MPEGTS播放器: 播放中');
            showMsg("MPEGTS播放器播放中");
            setTimeout(function () {
                hideChannelInfo();
            }, 2000);
        });

        // 缓冲事件
        player.on(mpegts.Events.BUFFERING, (isBuffering) => {
            console.log('MPEGTS播放器: 缓冲中', isBuffering);
            if (isBuffering) {
                showMsg("MPEGTS播放器缓冲中...");
            }
        });

        // 结束事件
        player.on(mpegts.Events.ENDED, () => {
            console.log('MPEGTS播放器: 播放结束');
            showMsg("播放已结束");
        });

        // 保存播放器实例
        mpegtsPlayer = player;

    } catch (e) {
        showMsg("MPEGTS播放器异常: " + e.message);
        console.error('MPEGTS播放器初始化错误:', e);
    }
}

function stopMpegtsPlayer() {
    try {
        var videoElement = document.getElementById("shaka-video");
        var avplayElement = document.getElementById("avplay-object");

        // 停止并销毁MPEGTS播放器实例
        if (mpegtsPlayer) {
            mpegtsPlayer.destroy();
            mpegtsPlayer = null;
        }

        // 隐藏video元素，显示avplay-object
        videoElement.style.display = "none";
        avplayElement.style.display = "block";

    } catch (e) {
        console.log("停止MPEGTS播放器播放失败: " + e.message);
    }
}

// 停止当前播放器
function stopCurrentPlayer() {
    try {
        // 停止AVPlay播放器
        try {
            webapis.avplay.stop();
            webapis.avplay.close();
        } catch (e) {
            // AVPlay可能未初始化，忽略错误
        }
        
        // 停止MPEGTS播放器
        stopMpegtsPlayer();
        
        console.log("已停止所有播放器");
    } catch (e) {
        console.log("停止播放失败: " + e.message);
    }
}

// 播放指定URL
async function playUrl(url) {
    if (currentPlayerType === 'avplay') {
        preparePlayer(url);
    } else if (currentPlayerType === 'mpegts') {
        if (mpegts.getFeatureList().mseLivePlayback) {
            console.log("mpegts准备播放");
            await prepareMpegtsPlayer(url);
        } else {
            console.error('Browser not supported for MSE!');
            showMsg('当前电视环境不支持 MSE，请尝试 AVPlay 方案');
        }
    }
}
