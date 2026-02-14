// 播放器模块 - 处理AVPlay、MPEGTS和Video.js播放器

var currentPlayerType = 'videojs'; // avplay、mpegts 或 videojs
var mpegtsPlayer = null;
var videojsPlayer = null;

// AVPlay播放器
function preparePlayer(url) {
    try {
        // 先关闭之前的AVPlay实例
        try {
            webapis.avplay.close();
        } catch (e) {
            // 忽略错误
        }

        // 确保隐藏video元素，显示avplay-object
        var videoElement = document.getElementById("html-player");
        var avplayElement = document.getElementById("avplay-object");

        // 如果video元素存在，隐藏它
        if (videoElement) {
            videoElement.style.display = "none";
        }

        // 显示avplay-object
        avplayElement.style.display = "block";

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
        // 先销毁之前的MPEGTS播放器实例
        if (mpegtsPlayer) {
            mpegtsPlayer.destroy();
            mpegtsPlayer = null;
        }

        // 检查video元素是否存在，如果不存在则重新创建
        var videoElement = document.getElementById("html-player");
        var avplayElement = document.getElementById("avplay-object");

        if (!videoElement) {
            // 重新创建video元素
            videoElement = document.createElement("video");
            videoElement.id = "html-player";
            videoElement.style.position = "absolute";
            videoElement.style.width = "1920px";
            videoElement.style.height = "1080px";
            videoElement.style.top = "0";
            videoElement.style.left = "0";
            document.body.appendChild(videoElement);
        }

        // 重置video元素的className（移除Video.js添加的类名）
        videoElement.className = "";

        // 显示video元素，隐藏avplay-object
        videoElement.style.display = "block";
        avplayElement.style.display = "none";

        showMsg("正在使用MPEGTS播放器播放...");

        // 创建播放器实例
        var player = mpegts.createPlayer({
            type: 'mse',
            isLive: true,
            url: url,
            hasAudio: false
        }, {
            forceVideoTrack: true, // 强制视频轨道
            enableStallDetached: true,
            fixAudioTimestamp: false // 既然没音频，关掉干扰项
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
        var videoElement = document.getElementById("html-player");
        var avplayElement = document.getElementById("avplay-object");

        // 停止并销毁MPEGTS播放器实例
        if (mpegtsPlayer) {
            mpegtsPlayer.destroy();
            mpegtsPlayer = null;
        }

        // 隐藏video元素（如果存在），显示avplay-object
        if (videoElement) {
            videoElement.style.display = "none";
        }
        if (avplayElement) {
            avplayElement.style.display = "block";
        }

    } catch (e) {
        console.log("停止MPEGTS播放器播放失败: " + e.message);
    }
}

// Video.js播放器
async function prepareVideojsPlayer(url) {
    try {
        // 先销毁之前的Video.js播放器实例
        if (videojsPlayer) {
            videojsPlayer.dispose();
            videojsPlayer = null;
        }

        // 检查video元素是否存在，如果不存在则重新创建
        var videoElement = document.getElementById("html-player");
        var avplayElement = document.getElementById("avplay-object");

        if (!videoElement) {
            // 重新创建video元素
            videoElement = document.createElement("video");
            videoElement.id = "html-player";
            videoElement.style.position = "absolute";
            videoElement.style.width = "1920px";
            videoElement.style.height = "1080px";
            videoElement.style.top = "0";
            videoElement.style.left = "0";
            videoElement.className = "video-js vjs-default-skin";
            document.body.appendChild(videoElement);
        }

        // 显示video元素，隐藏avplay-object
        videoElement.style.display = "block";
        avplayElement.style.display = "none";

        showMsg("正在使用Video.js播放器播放...");

        // 创建Video.js播放器
        videojsPlayer = videojs('html-player', {
            autoplay: 'any',
            fluid: true,
            html5: {
                vhs: {
                    // 1. 减少启动时加载的切片数量（默认是 3）
                    initialQuantity: 1,
                    // 2. 限制最大缓冲区，防止过度加载导致的内存占用
                    maxMaxBufferLength: 10,
                    // 3. 目标延迟：尝试保持在距离直播边缘较近的位置
                    targetLivePlayerDelay: 0,
                    // 4. 允许在首个切片加载完后立即开始播放
                    fastStart: true,
                    // 5. 开启实验性的更精细缓冲区管理
                    useBandwidthFromLocalStorage: true
                }
            },
            // controlBar: {
            //     children: [
            //         'playToggle',
            //         'progressControl',
            //         'volumePanel',
            //         'fullscreenToggle'
            //     ]
            // }
        });

        // 设置视频源
        videojsPlayer.src({
            src: url,
            type: 'application/x-mpegURL'
        });

        // 播放器准备就绪
        videojsPlayer.ready(function () {
            console.log('Video.js播放器已准备就绪');
            showMsg("Video.js播放器准备就绪");
        });

        // 播放事件
        videojsPlayer.on('play', function () {
            console.log('Video.js播放器: 播放中');
            showMsg("Video.js播放器播放中");
            setTimeout(function () {
                hideChannelInfo();
            }, 2000);
        });

        // 缓冲事件
        videojsPlayer.on('waiting', function () {
            console.log('Video.js播放器: 缓冲中');
            showMsg("Video.js播放器缓冲中...");
        });

        // 可以播放事件
        videojsPlayer.on('canplay', function () {
            console.log('Video.js播放器: 可以播放');
            showMsg("Video.js播放器缓冲完成");
        });

        // 错误事件
        videojsPlayer.on('error', function () {
            var error = videojsPlayer.error();
            console.error('Video.js播放器报错:', error.code, error.message);
            showMsg("Video.js播放器错误: " + error.message);
        });

        // 结束事件
        videojsPlayer.on('ended', function () {
            console.log('Video.js播放器: 播放结束');
            showMsg("播放已结束");
        });

        // 开始播放
        videojsPlayer.play().catch(function (e) {
            console.log("自动播放被拦截，请手动点击播放");
        });

    } catch (e) {
        showMsg("Video.js播放器异常: " + e.message);
        console.error('Video.js播放器初始化错误:', e);
    }
}

function stopVideojsPlayer() {
    try {
        // 停止并销毁Video.js播放器实例
        if (videojsPlayer) {
            videojsPlayer.dispose();
            videojsPlayer = null;
        }
    } catch (e) {
        console.log("停止Video.js播放器失败: " + e.message);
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

        // 停止Video.js播放器
        stopVideojsPlayer();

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
    } else if (currentPlayerType === 'videojs') {
        console.log("videojs准备播放");
        await prepareVideojsPlayer(url);
    }
}
