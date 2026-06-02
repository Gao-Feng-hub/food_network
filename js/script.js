/* ===== 页面加载完成后执行所有初始化逻辑 ===== */
document.addEventListener('DOMContentLoaded', () => {

    // ---- 获取页面中所有需要操作的 DOM 元素引用 ----
    const navLinks = document.querySelectorAll('.nav-link');           // 所有导航链接
    const menuToggle = document.querySelector('.menu-toggle');         // 移动端汉堡菜单按钮
    const navLinksList = document.querySelector('.nav-links');         // 导航链接列表容器
    const navAuth = document.getElementById('navAuth');                // 登录/用户状态区域
    const categoryBtns = document.querySelectorAll('.category-btn');   // 分类筛选按钮
    const foodCards = document.querySelectorAll('.food-card');         // 所有美食卡片
    const addToFavoriteBtns = document.querySelectorAll('.add-to-favorite'); // 收藏按钮
    const contactForm = document.getElementById('contactForm');        // 联系表单
    const contactLoginTip = document.getElementById('contactLoginTip'); // 未登录提示遮罩
    const nameInput = document.getElementById('name');                 // 姓名输入框
    const backToTop = document.getElementById('backToTop');            // 返回顶部按钮
    const header = document.querySelector('.header');                  // 导航栏

    // ---- 轮播图相关元素 ----
    const carouselTrack = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    const dots = document.querySelectorAll('.dot');

    /* ============================================================
       1. 登录状态管理
    ============================================================ */

    /**
     * 获取当前登录用户信息
     * @returns {Object|null} 返回用户对象 {username, email}，未登录返回 null
     */
    function getCurrentUser() {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    }

    /**
     * 更新导航栏中的登录/用户状态显示
     * 已登录时显示用户名+退出按钮，未登录时显示登录+注册链接
     */
    function updateAuthUI() {
        const user = getCurrentUser();
        if (user) {
            // 已登录：显示用户名和退出按钮
            navAuth.innerHTML = `
                <div class="nav-user-info">
                    <span class="nav-user-avatar">${user.username.charAt(0)}</span>
                    <span class="nav-user-name">${user.username}</span>
                    <button class="nav-logout-btn" id="logoutBtn">退出</button>
                </div>
            `;
            // 绑定退出登录事件
            document.getElementById('logoutBtn').addEventListener('click', logout);
        } else {
            // 未登录：显示登录和注册链接
            navAuth.innerHTML = `
                <div class="nav-auth-links">
                    <a href="html/login.html" class="nav-auth-link">登录</a>
                    <a href="html/register.html" class="nav-auth-link nav-auth-register">注册</a>
                </div>
            `;
        }
    }

    /**
     * 退出登录：清除当前用户信息，刷新页面
     */
    function logout() {
        localStorage.removeItem('currentUser');
        window.location.reload();
    }

    /* ============================================================
       2. 联系表单保护：未登录时遮罩表单，已登录自动填充用户名
    ============================================================ */

    /**
     * 根据登录状态控制联系表单区域的显示
     * 已登录：填充用户名、隐藏遮罩、启用表单
     * 未登录：清空用户名、显示遮罩、禁用表单
     */
    function updateContactSection() {
        const user = getCurrentUser();
        if (user) {
            // 已登录：自动填充用户名（只读），隐藏登录提示遮罩
            nameInput.value = user.username;
            contactLoginTip.style.display = 'none';
            contactForm.style.display = 'block';
        } else {
            // 未登录：清空用户名，显示登录提示遮罩，隐藏表单
            nameInput.value = '';
            contactLoginTip.style.display = 'block';
            contactForm.style.display = 'none';
        }
    }

    /* ============================================================
       3. 轮播图功能：自动播放 + 手动切换
    ============================================================ */

    if (carouselTrack) {
        let currentIndex = 0;              // 当前幻灯片索引
        let autoPlayInterval;              // 自动播放定时器
        const AUTO_PLAY_DELAY = 4000;      // 自动播放间隔（毫秒）

        /**
         * 切换到指定索引的幻灯片
         * @param {number} index - 目标幻灯片索引（支持循环）
         */
        function goToSlide(index) {
            // 移除所有幻灯片的激活状态
            slides.forEach(s => s.classList.remove('active'));
            dots.forEach(d => d.classList.remove('active'));

            // 计算实际索引（支持循环）
            currentIndex = (index + slides.length) % slides.length;

            // 激活目标幻灯片和对应指示点
            slides[currentIndex].classList.add('active');
            dots[currentIndex].classList.add('active');
        }

        /** 切换到下一张 */
        function nextSlide() {
            goToSlide(currentIndex + 1);
        }

        /** 切换到上一张 */
        function prevSlide() {
            goToSlide(currentIndex - 1);
        }

        /** 启动自动播放 */
        function startAutoPlay() {
            stopAutoPlay();
            autoPlayInterval = setInterval(nextSlide, AUTO_PLAY_DELAY);
        }

        /** 停止自动播放 */
        function stopAutoPlay() {
            clearInterval(autoPlayInterval);
        }

        // 绑定上一张按钮事件
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                startAutoPlay();  // 手动切换后重置自动计时
            });
        }

        // 绑定下一张按钮事件
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                startAutoPlay();
            });
        }

        // 绑定指示点点击事件
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                goToSlide(index);
                startAutoPlay();
            });
        });

        // 鼠标悬停暂停播放，移出恢复
        const carouselContainer = document.querySelector('.carousel-container');
        if (carouselContainer) {
            carouselContainer.addEventListener('mouseenter', stopAutoPlay);
            carouselContainer.addEventListener('mouseleave', startAutoPlay);
        }

        // 启动自动播放，并初始化第一张幻灯片
        startAutoPlay();
        if (slides.length > 0) {
            slides[0].classList.add('active');
            if (dots[0]) dots[0].classList.add('active');
        }
    }

    /* ============================================================
       4. 导航栏交互：平滑滚动 + 移动端菜单
    ============================================================ */

    // 导航链接点击：平滑滚动到对应区域
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // 只处理页内锚点链接（以 # 开头）
            if (!href.startsWith('#')) return;

            e.preventDefault();
            const targetSection = document.querySelector(href);

            if (targetSection) {
                // 计算滚动位置（减去导航栏高度）
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }

            // 高亮当前导航链接
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // 移动端菜单：点击后自动关闭
            navLinksList.classList.remove('active');
            menuToggle.classList.remove('active');
        });
    });

    // 移动端汉堡菜单点击切换
    menuToggle.addEventListener('click', () => {
        navLinksList.classList.toggle('active');
        menuToggle.classList.toggle('active');
    });

    /* ============================================================
       5. 美食分类筛选
    ============================================================ */

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-category');  // 获取选中分类

            // 切换按钮激活状态
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // 根据分类显示/隐藏美食卡片
            foodCards.forEach(card => {
                if (category === 'all' || card.getAttribute('data-category') === category) {
                    // 匹配则显示（带动画）
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 10);
                } else {
                    // 不匹配则淡出后隐藏
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });

    /* ============================================================
       6. 收藏功能：点击收藏按钮切换状态
    ============================================================ */

    addToFavoriteBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();  // 防止触发卡片点击弹窗

            const card = btn.closest('.food-card');
            const foodName = card.querySelector('.food-name').textContent;

            if (btn.classList.contains('favorited')) {
                // 已收藏 -> 取消收藏
                btn.classList.remove('favorited');
                btn.style.background = 'rgba(255, 255, 255, 0.9)';
                showNotification(`已取消收藏「${foodName}」`, 'info');
            } else {
                // 未收藏 -> 加入收藏
                btn.classList.add('favorited');
                btn.style.background = '#ff6b6b';
                showNotification(`已收藏「${foodName}」到我的美食列表`, 'success');
            }
        });
    });

    /* ============================================================
       7. 联系表单提交：保存留言并自动记录登录用户名
    ============================================================ */

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 再次检查登录状态（防止绕过前端检查）
        const user = getCurrentUser();
        if (!user) {
            showNotification('请先登录后再提交留言', 'info');
            window.location.href = 'html/login.html?redirect=index.html#contact';
            return;
        }

        // 获取表单数据
        const name = nameInput.value;                              // 已自动填充登录用户名
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;

        // 构造提交记录对象
        const submission = {
            id: Date.now(),                                        // 唯一 ID（使用时间戳）
            name,                                                  // 登录用户名
            email,
            message,
            date: new Date().toLocaleString('zh-CN'),              // 格式化的提交时间
            replies: []                                            // 回复列表，初始为空
        };

        // 从 localStorage 读取已有记录，将新记录插入到最前面
        const records = JSON.parse(localStorage.getItem('contactRecords') || '[]');
        records.unshift(submission);
        localStorage.setItem('contactRecords', JSON.stringify(records));

        // 提示提交成功并重置表单
        showNotification(`感谢您的留言，${name}！我们会尽快回复您。`, 'success');
        contactForm.reset();
        // 重置后重新填充用户名（reset 会清空所有字段）
        nameInput.value = user.username;
    });

    /* ============================================================
       8. 滚动事件：导航栏效果 + 返回顶部按钮 + 导航高亮
    ============================================================ */

    window.addEventListener('scroll', () => {
        // 导航栏滚动阴影效果
        if (window.scrollY > 100) {
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
            header.style.background = 'rgba(255, 255, 255, 0.98)';
        } else {
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
            header.style.background = 'rgba(255, 255, 255, 0.95)';
        }

        // 滚动超过 500px 显示返回顶部按钮
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }

        // 根据滚动位置自动高亮对应的导航项
        const sections = document.querySelectorAll('section[id]');
        let currentSection = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });

    /* ============================================================
       9. 返回顶部按钮点击事件
    ============================================================ */

    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    /* ============================================================
       10. 美食卡片点击：弹出详情模态框
    ============================================================ */

    foodCards.forEach(card => {
        card.addEventListener('click', () => {
            const foodName = card.querySelector('.food-name').textContent;
            const foodDesc = card.querySelector('.food-desc').textContent;
            const foodRating = card.querySelector('.food-rating').textContent;
            const foodTag = card.querySelector('.food-tag').textContent;

            showFoodModal(foodName, foodDesc, foodRating, foodTag);
        });
    });

    /* ============================================================
       11. 初始化：更新登录 UI 和联系表单状态
    ============================================================ */

    updateAuthUI();          // 更新导航栏登录状态
    updateContactSection();  // 根据登录状态控制联系表单
});

/* =====================================================================
   全局工具函数：通知提示、美食详情弹窗
===================================================================== */

/**
 * 显示屏幕右上角的通知提示
 * @param {string} message - 提示文字
 * @param {string} type    - 类型：'success'（成功）| 'info'（信息）
 */
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // 设置内联样式（定位 + 渐变背景 + 飞入动画）
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 30px;
        padding: 15px 25px;
        border-radius: 10px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(120%);
        transition: transform 0.3s ease;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    `;

    // 根据类型设置背景色
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    } else if (type === 'info') {
        notification.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    }

    // 添加到页面
    document.body.appendChild(notification);

    // 飞入动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);

    // 3秒后自动消失
    setTimeout(() => {
        notification.style.transform = 'translateX(120%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

/**
 * 显示美食详情模态框
 * @param {string} name   - 菜名
 * @param {string} desc   - 描述
 * @param {string} rating - 评分
 * @param {string} tag    - 分类标签
 */
function showFoodModal(name, desc, rating, tag) {
    // 创建模态框容器
    const modal = document.createElement('div');
    modal.className = 'food-modal';

    // 填充模态框内容
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeModal()"></div>
        <div class="modal-content">
            <span class="modal-close" onclick="closeModal()">×</span>
            <div class="modal-header">
                <span class="modal-tag">${tag}</span>
                <span class="modal-rating">${rating}</span>
            </div>
            <h3 class="modal-title">${name}</h3>
            <p class="modal-desc">${desc}</p>
            <div class="modal-actions">
                <button class="btn btn-primary" onclick="closeModal()">了解更多</button>
            </div>
        </div>
    `;

    // 设置模态框样式
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        display: flex;
        justify-content: center;
        align-items: center;
        animation: fadeIn 0.3s ease;
    `;

    // 动态注入模态框所需的内联样式
    const style = document.createElement('style');
    style.textContent = `
        .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(5px);
        }
        .modal-content {
            position: relative;
            background: white;
            padding: 40px;
            border-radius: 20px;
            max-width: 500px;
            width: 90%;
            animation: slideUp 0.3s ease;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        .modal-close {
            position: absolute;
            top: 15px;
            right: 20px;
            font-size: 30px;
            cursor: pointer;
            color: #999;
            transition: color 0.3s ease;
        }
        .modal-close:hover { color: #333; }
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        .modal-tag {
            padding: 5px 15px;
            background: #f5e6d3;
            color: #d4a373;
            border-radius: 20px;
            font-size: 12px;
        }
        .modal-rating { font-size: 16px; color: #ffb347; }
        .modal-title {
            font-size: 28px;
            font-weight: 600;
            margin-bottom: 15px;
            color: #333;
        }
        .modal-desc {
            color: #666;
            line-height: 1.8;
            margin-bottom: 25px;
        }
        .modal-actions { text-align: center; }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slideUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;

    document.head.appendChild(style);
    document.body.appendChild(modal);

    // 按 ESC 键关闭模态框
    document.addEventListener('keydown', handleKeydown);

    function handleKeydown(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    }

    /**
     * 关闭模态框（挂载到 window 供 HTML onclick 调用）
     */
    window.closeModal = function() {
        modal.style.animation = 'fadeOut 0.3s ease';
        const content = modal.querySelector('.modal-content');
        content.style.animation = 'slideDown 0.3s ease';

        setTimeout(() => {
            modal.remove();
            style.remove();
            document.removeEventListener('keydown', handleKeydown);
        }, 300);
    };

    // 注入关闭动画样式
    const additionalStyle = document.createElement('style');
    additionalStyle.textContent = `
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        @keyframes slideDown {
            from { opacity: 1; transform: translateY(0); }
            to { opacity: 0; transform: translateY(30px); }
        }
    `;
    document.head.appendChild(additionalStyle);
}