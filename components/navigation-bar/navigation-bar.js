Component({

  options: {

    multipleSlots: true

  },

  properties: {

    extClass: {

      type: String,

      value: ''

    },

    title: {

      type: String,

      value: ''

    },

    background: {

      type: String,

      value: ''

    },

    color: {

      type: String,

      value: ''

    },

    back: {

      type: Boolean,

      value: true

    },

    loading: {

      type: Boolean,

      value: false

    },

    homeButton: {

      type: Boolean,

      value: false

    },

    animated: {

      type: Boolean,

      value: true

    },

    show: {

      type: Boolean,

      value: true,

      observer: '_showChange'

    },

    delta: {

      type: Number,

      value: 1

    }

  },

  data: {

    displayStyle: ''

  },

  lifetimes: {

    attached() {

      const rect = wx.getMenuButtonBoundingClientRect()

      wx.getSystemInfo({

        success: (res) => {

          const isAndroid = res.platform === 'android'

          const isDevtools = res.platform === 'devtools'

          this.setData({

            ios: !isAndroid,

            innerPaddingRight: `padding-right: {rect.right - rect.left}px;`,

            leftWidth: `width: {rect.width}px;`,

            safeAreaTop: isDevtools || isAndroid ? `height: calc(var(--height) + {(rect.top - res.statusBarHeight) - 4}px); padding-top: {(rect.top - res.statusBarHeight - 4)}px;` : ''

          })

        }

      })

    }

  },

  methods: {

    _showChange(show) {

      const animated = this.data.animated

      let displayStyle = ''

      if (animated) {

        displayStyle = `opacity: {show ? 1 : 0};transition:opacity 0.5s;`

      } else {

        displayStyle = show ? '' : 'display: none'

      }

      this.setData({

        displayStyle

      })

    },

    back() {

      const data = this.data

      if (data.delta) {

        wx.navigateBack({

          delta: data.delta

        })

      }

      this.triggerEvent('back', { delta: data.delta }, {})

    },

    home() {

      wx.switchTab({

        url: '/pages/index/index'

      })

    }

  }

})
