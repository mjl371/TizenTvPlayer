var config = {
    defaultPlayer: 'videojs',
    m3uUrl: '',
    epgSource: 'm3u',
    epgUrl: ''
};
var isConfigPageVisible = false;

function loadConfig() {
    try {
        var savedConfig = localStorage.getItem('tvplayer-config');
        if (savedConfig) {
            config = JSON.parse(savedConfig);
            console.log('配置加载成功:', config);
        }
    } catch (e) {
        console.log('加载配置失败: ' + e.message);
    }
}

function updateEpgUrlVisibility() {
    var epgSource = document.getElementById('epg-source').value;
    var epgUrlItem = document.querySelector('label[for="epg-url"]').parentElement;
    
    if(epgSource === 'm3u') {
        epgUrlItem.style.display = 'none';
    } else {
        epgUrlItem.style.display = 'block';
    }
}

function showConfigPage() {
    // 填充配置页面表单
    document.getElementById('default-player').value = config.defaultPlayer;
    document.getElementById('m3u-url').value = config.m3uUrl;
    // 设置EPG加载选项
    document.getElementById('epg-source').value = config.epgSource;
    document.getElementById('epg-url').value = config.epgUrl;
    
    // 设置input元素为只读，防止自动弹出键盘
    document.getElementById('m3u-url').readOnly = true;
    document.getElementById('epg-url').readOnly = true;
    
    // 更新epg-url的显示状态
    updateEpgUrlVisibility();
    
    // 显示配置页面
    document.getElementById('config-page').classList.add('show');
    isConfigPageVisible = true;
    
    // 延迟设置焦点到第一个配置项
    setTimeout(function() {
        document.getElementById('default-player').focus();
    }, 100);
}

function hideConfigPage() {
    // 隐藏配置页面
    document.getElementById('config-page').classList.remove('show');
    isConfigPageVisible = false;
    
    // 移除焦点
    document.activeElement.blur();
}

function saveConfig() {
    // 从表单获取配置
    config.defaultPlayer = document.getElementById('default-player').value;
    config.m3uUrl = document.getElementById('m3u-url').value;
    // 从select获取EPG加载选项
    config.epgSource = document.getElementById('epg-source').value;
    config.epgUrl = document.getElementById('epg-url').value;
    
    // 保存配置到localStorage
    try {
        localStorage.setItem('tvplayer-config', JSON.stringify(config));
        showMsg('配置保存成功');
        
        // 先停止当前播放器
        stopCurrentPlayer();
        
        // 更新当前播放器类型
        currentPlayerType = config.defaultPlayer;
        
        // 重新加载播放列表
        playlist = [];
        loadPlaylist();
        
        // 隐藏配置页面
        hideConfigPage();
    } catch (e) {
        console.log('保存配置失败: ' + e.message);
        showMsg('保存配置失败');
    }
}

function navigateConfigItems(direction) {
    // 获取所有配置项
    var allItems = [
        document.getElementById('default-player'),
        document.getElementById('m3u-url'),
        document.getElementById('epg-source'),
        document.getElementById('epg-url'),
        document.getElementById('save-config'),
        document.getElementById('cancel-config')
    ];
    
    // 过滤出可见的配置项
    var configItems = allItems.filter(function(item) {
        // 对于epg-url，检查其父元素是否可见
        if(item.id === 'epg-url') {
            var parent = item.parentElement;
            return parent && parent.style.display !== 'none';
        }
        return true;
    });
    
    var currentIndex = -1;
    var activeElement = document.activeElement;
    
    // 找到当前焦点的索引
    for(var i = 0; i < configItems.length; i++) {
        if(configItems[i] === activeElement) {
            currentIndex = i;
            break;
        }
    }
    
    // 计算新的索引
    var newIndex = currentIndex + direction;
    
    // 边界检查
    if(newIndex < 0) {
        newIndex = configItems.length - 1;
    } else if(newIndex >= configItems.length) {
        newIndex = 0;
    }
    
    // 设置焦点到新的配置项
    if(configItems[newIndex]) {
        configItems[newIndex].focus();
    }
}

function handleConfigKeydown(e) {
    if(!isConfigPageVisible) return;
    
    var activeElement = document.activeElement;
    
    if(e.keyCode === 40 || e.keyCode === 39) { // 下键或右键
        e.preventDefault();
        navigateConfigItems(1);
    } else if(e.keyCode === 38 || e.keyCode === 37) { // 上键或左键
        e.preventDefault();
        navigateConfigItems(-1);
    } else if(e.keyCode === 13) { // 确定键
        // 如果焦点在text input元素上，取消只读状态并让用户输入
        if(activeElement.tagName === 'INPUT' && activeElement.type === 'text') {
            e.preventDefault();
            activeElement.readOnly = false;
            activeElement.focus();
            return;
        }
        
        // 如果焦点在select元素上，切换到下一个选项
        if(activeElement.tagName === 'SELECT') {
            e.preventDefault();
            var options = activeElement.options;
            var currentIndex = activeElement.selectedIndex;
            var nextIndex = (currentIndex + 1) % options.length;
            activeElement.selectedIndex = nextIndex;
            
            // 如果是epg-source选项，更新epg-url的显示状态
            if(activeElement.id === 'epg-source') {
                updateEpgUrlVisibility();
            }
            return;
        }
        
        e.preventDefault();
        if(activeElement.id === 'save-config') {
            saveConfig();
        } else if(activeElement.id === 'cancel-config') {
            hideConfigPage();
        }
    } else if(e.keyCode === 10009) { // 返回键
        // 如果焦点在input元素上，恢复只读状态并导航到下一个
        if(activeElement.tagName === 'INPUT') {
            e.preventDefault();
            activeElement.readOnly = true;
            // 导航到下一个配置项，移除当前焦点
            navigateConfigItems(1);
            return;
        }
        // 否则退出配置页面
        e.preventDefault();
        hideConfigPage();
    }
}

function initConfigEvents() {
    // 添加配置按钮事件监听
    document.getElementById('save-config').addEventListener('click', saveConfig);
    document.getElementById('cancel-config').addEventListener('click', hideConfigPage);
    
    // 添加input元素的blur事件监听，当用户完成输入后恢复只读状态
    var m3uUrlInput = document.getElementById('m3u-url');
    var epgUrlInput = document.getElementById('epg-url');
    
    m3uUrlInput.addEventListener('blur', function() {
        this.readOnly = true;
    });
    
    epgUrlInput.addEventListener('blur', function() {
        this.readOnly = true;
    });
}
